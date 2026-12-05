import { NextResponse } from "next/server";
import { z } from "zod";
import { createServiceRoleClient } from "@/lib/supabase/server";
import {
  uploadFileToSupabaseStorage,
  removeFileFromSupabaseStorage,
} from "@/lib/supabase/storage";
import { checkServerlessRateLimit } from "@/lib/rate-limit";

const admissionFormSchema = z.object({
  student_name_bn: z.string().trim().min(2, "শিক্ষার্থীর বাংলা নাম আবশ্যক").max(120),
  student_name_en: z.string().trim().min(2, "Student English name is required").max(120),
  date_of_birth: z.string().regex(/^[0-9]{4}-[0-9]{2}-[0-9]{2}$/, "সঠিক জন্ম তারিখ দিন"),
  birth_reg_no: z
    .string()
    .trim()
    .regex(/^[0-9]{10,17}$/, "সঠিক ১০ থেকে ১৭ ডিজিটের জন্ম নিবন্ধন নম্বর দিন"),
  gender: z.enum(["male", "female"]).default("male"),
  department_slug: z.enum(["general", "noorani", "nazera", "pre-hifz", "hifz"]),
  applying_class_name: z.string().trim().min(1, "শ্রেণি নির্বাচন করুন").max(80),
  residence_type: z.enum(["residential", "non_residential", "day_care"]),
  campus_code: z.enum(["campus-1", "campus-2"]),
  father_name: z.string().trim().min(2, "পিতার নাম আবশ্যক").max(120),
  mother_name: z.string().trim().min(2, "মাতার নাম আবশ্যক").max(120),
  guardian_phone: z
    .string()
    .trim()
    .regex(/^01[3-9][0-9]{8}$/, "সঠিক ১১ ডিজিটের মোবাইল নম্বর দিন"),
  guardian_nid: z
    .string()
    .trim()
    .regex(/^[0-9]{10,17}$/, "সঠিক ১০, ১৩ বা ১৭ ডিজিটের NID নম্বর দিন"),
  present_address: z.string().trim().min(5, "বর্তমান ঠিকানা লিখুন").max(300),
});

export async function POST(req: Request) {
  let uploadedPhotoPath: string | null = null;
  let uploadedCertPath: string | null = null;

  try {
    const clientIp =
      req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      req.headers.get("x-real-ip") ||
      "unknown";

    const rateCheck = await checkServerlessRateLimit({
      ip: clientIp,
      endpoint: "admission",
      maxHits: 5,
      windowSeconds: 600,
    });

    if (!rateCheck.allowed) {
      return NextResponse.json(
        { error: rateCheck.error || "অনুরোধ সীমা অতিক্রম করেছে।" },
        { status: rateCheck.status }
      );
    }

    const formData = await req.formData();

    if (String(formData.get("website") || "").length > 0) {
      return NextResponse.json({ error: "Invalid submission." }, { status: 400 });
    }

    const parsed = admissionFormSchema.safeParse({
      student_name_bn: formData.get("student_name_bn"),
      student_name_en: formData.get("student_name_en"),
      date_of_birth: formData.get("date_of_birth"),
      birth_reg_no: formData.get("birth_reg_no"),
      gender: formData.get("gender") || "male",
      department_slug: formData.get("department_slug"),
      applying_class_name: formData.get("applying_class_name"),
      residence_type: formData.get("residence_type"),
      campus_code: formData.get("campus_code"),
      father_name: formData.get("father_name"),
      mother_name: formData.get("mother_name"),
      guardian_phone: formData.get("guardian_phone"),
      guardian_nid: formData.get("guardian_nid"),
      present_address: formData.get("present_address"),
    });

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "ফর্মের তথ্য সঠিক নয়।" },
        { status: 400 }
      );
    }

    const photoFile = formData.get("student_photo") as File | null;
    const birthCertFile = formData.get("birth_cert") as File | null;

    if (photoFile && photoFile.size > 0) {
      const meta = await uploadFileToSupabaseStorage(
        photoFile,
        "admission-docs",
        "student-photos"
      );
      uploadedPhotoPath = meta.storagePath;
    }

    if (birthCertFile && birthCertFile.size > 0) {
      const meta = await uploadFileToSupabaseStorage(
        birthCertFile,
        "admission-docs",
        "birth-certificates"
      );
      uploadedCertPath = meta.storagePath;
    }

    const supabase = createServiceRoleClient();
    const academicYear = "2027";
    const applicationNo = `TUCM-${academicYear}-${Math.floor(
      100000 + Math.random() * 900000
    )}`;

    const { error: dbError } = await supabase
      .from("admission_applications")
      .insert({
        application_no: applicationNo,
        academic_year: academicYear,
        ...parsed.data,
        student_photo_path: uploadedPhotoPath,
        birth_cert_path: uploadedCertPath,
        status: "pending",
      });

    if (dbError) {
      await Promise.all([
        removeFileFromSupabaseStorage("admission-docs", uploadedPhotoPath),
        removeFileFromSupabaseStorage("admission-docs", uploadedCertPath),
      ]);

      if (dbError.code === "23505") {
        return NextResponse.json(
          {
            error:
              "এই জন্ম নিবন্ধন নম্বর দিয়ে ইতিমধ্যে আবেদন জমা দেওয়া হয়েছে (Duplicate Application)।",
          },
          { status: 409 }
        );
      }
      return NextResponse.json(
        { error: "আবেদন সংরক্ষণে সমস্যা হয়েছে।" },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      application_no: applicationNo,
      student_name_bn: parsed.data.student_name_bn,
      student_name_en: parsed.data.student_name_en,
      applying_class_name: parsed.data.applying_class_name,
      campus_code: parsed.data.campus_code,
    });
  } catch (err) {
    await Promise.all([
      removeFileFromSupabaseStorage("admission-docs", uploadedPhotoPath),
      removeFileFromSupabaseStorage("admission-docs", uploadedCertPath),
    ]);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "সার্ভার ত্রুটি ঘটেছে।" },
      { status: 500 }
    );
  }
}
