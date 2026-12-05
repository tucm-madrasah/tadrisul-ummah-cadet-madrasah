import { createServiceRoleClient } from "./server";

export interface StoredFileMetadata {
  bucket: "public-media" | "admission-docs";
  storagePath: string;
  publicUrl: string | null;
  originalName: string;
  mimeType: string;
  sizeBytes: number;
}

// SVG intentionally excluded to eliminate Stored XSS via XML/Script payloads
const ALLOWED_PUBLIC_MIMES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "application/pdf",
  "video/mp4",
  "video/webm",
];

const ALLOWED_PRIVATE_MIMES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "application/pdf",
];

const MIME_TO_EXTENSIONS: Record<string, string[]> = {
  "image/jpeg": ["jpg", "jpeg"],
  "image/png": ["png"],
  "image/webp": ["webp"],
  "application/pdf": ["pdf"],
  "video/mp4": ["mp4"],
  "video/webm": ["webm"],
};

function verifyMagicBytes(buffer: Buffer, mimeType: string): boolean {
  if (buffer.length < 12) return false;
  if (mimeType === "image/jpeg") {
    return buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  }
  if (mimeType === "image/png") {
    return (
      buffer[0] === 0x89 &&
      buffer[1] === 0x50 &&
      buffer[2] === 0x4e &&
      buffer[3] === 0x47
    );
  }
  if (mimeType === "image/webp") {
    return (
      buffer.subarray(0, 4).toString("ascii") === "RIFF" &&
      buffer.subarray(8, 12).toString("ascii") === "WEBP"
    );
  }
  if (mimeType === "application/pdf") {
    return buffer.subarray(0, 4).toString("ascii") === "%PDF";
  }
  if (mimeType === "video/mp4") {
    return buffer.subarray(4, 8).toString("ascii") === "ftyp";
  }
  if (mimeType === "video/webm") {
    return (
      buffer[0] === 0x1a &&
      buffer[1] === 0x45 &&
      buffer[2] === 0xdf &&
      buffer[3] === 0xa3
    );
  }
  return false;
}

/**
 * Extracts Supabase Storage relative path from a full public URL so old files can be deleted safely.
 */
export function extractPublicStoragePath(publicUrl: string | null | undefined): string | null {
  if (!publicUrl) return null;
  const marker = "/storage/v1/object/public/public-media/";
  const idx = publicUrl.indexOf(marker);
  if (idx === -1) return null;
  return decodeURIComponent(publicUrl.slice(idx + marker.length));
}

export async function uploadFileToSupabaseStorage(
  file: File,
  bucket: "public-media" | "admission-docs",
  folder: string
): Promise<StoredFileMetadata> {
  if (!file || file.size === 0) {
    throw new Error("ফাইল নির্বাচন করা হয়নি।");
  }

  const maxBytes =
    bucket === "public-media" && file.type.startsWith("video/")
      ? 40 * 1024 * 1024
      : 8 * 1024 * 1024;

  if (file.size > maxBytes) {
    throw new Error(
      `ফাইলের সাইজ সীমা অতিক্রম করেছে (সর্বোচ্চ ${Math.round(maxBytes / (1024 * 1024))} MB)।`
    );
  }

  const allowed =
    bucket === "public-media" ? ALLOWED_PUBLIC_MIMES : ALLOWED_PRIVATE_MIMES;
  if (!allowed.includes(file.type)) {
    throw new Error("অননুমোদিত ফাইল ফরম্যাট (Unsupported or unsafe file type)।");
  }

  // Validate original file extension matches declared MIME type
  const rawExt = (file.name.split(".").pop() || "").toLowerCase().trim();
  const validExts = MIME_TO_EXTENSIONS[file.type] || [];
  if (!rawExt || !validExts.includes(rawExt)) {
    throw new Error("ফাইলের এক্সটেনশন ও ফরম্যাট সামঞ্জস্যপূর্ণ নয়।");
  }

  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);

  if (!verifyMagicBytes(buffer, file.type)) {
    throw new Error("ফাইলের বাইনারি সিগনেচার (Magic Bytes) সঠিক নয়।");
  }

  const canonicalExt = validExts[0];
  const storagePath = `${folder}/${Date.now()}-${Math.random()
    .toString(36)
    .slice(2, 10)}.${canonicalExt}`;

  const adminClient = createServiceRoleClient();
  const { error: uploadError } = await adminClient.storage
    .from(bucket)
    .upload(storagePath, buffer, {
      contentType: file.type,
      upsert: false,
    });

  if (uploadError) {
    throw new Error(`Storage আপলোড ব্যর্থ হয়েছে: ${uploadError.message}`);
  }

  let publicUrl: string | null = null;
  if (bucket === "public-media") {
    const { data } = adminClient.storage.from(bucket).getPublicUrl(storagePath);
    publicUrl = data.publicUrl;
  }

  return {
    bucket,
    storagePath,
    publicUrl,
    originalName: file.name,
    mimeType: file.type,
    sizeBytes: file.size,
  };
}

export async function removeFileFromSupabaseStorage(
  bucket: "public-media" | "admission-docs",
  storagePath: string | null | undefined
) {
  if (!storagePath) return;
  try {
    const adminClient = createServiceRoleClient();
    await adminClient.storage.from(bucket).remove([storagePath]);
  } catch {
    // Non-blocking cleanup
  }
}

export async function createPrivateSignedUrl(
  storagePath: string | null | undefined,
  expiresInSeconds = 300
): Promise<string | null> {
  if (!storagePath) return null;
  try {
    const adminClient = createServiceRoleClient();
    const { data, error } = await adminClient.storage
      .from("admission-docs")
      .createSignedUrl(storagePath, expiresInSeconds);
    if (error || !data) return null;
    return data.signedUrl;
  } catch {
    return null;
  }
}
