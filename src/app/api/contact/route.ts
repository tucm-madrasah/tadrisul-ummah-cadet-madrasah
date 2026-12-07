import { NextResponse } from "next/server";
import { z } from "zod";
import { createServiceRoleClient } from "@/lib/supabase/server";
import { checkServerlessRateLimit } from "@/lib/rate-limit";

const contactSchema = z.object({
  sender_name: z.string().trim().min(2, "আপনার নাম লিখুন").max(100),
  phone: z
    .string()
    .trim()
    .regex(/^01[3-9][0-9]{8}$/, "সঠিক ১১ ডিজিটের মোবাইল নম্বর দিন"),
  subject: z.string().trim().min(3, "বিষয় লিখুন").max(150),
  message: z.string().trim().min(10, "বার্তা কমপক্ষে ১০ অক্ষরের হতে হবে").max(1200),
  website: z.string().max(0, "Invalid submission").optional().default(""),
});

export async function POST(req: Request) {
  try {
    const clientIp =
      req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      req.headers.get("x-real-ip") ||
      "unknown";

    const rateCheck = await checkServerlessRateLimit({
      ip: clientIp,
      endpoint: "contact",
      maxHits: 5,
      windowSeconds: 600,
    });

    if (!rateCheck.allowed) {
      return NextResponse.json(
        { error: rateCheck.error || "অনুরোধ সীমা অতিক্রম করেছে।" },
        { status: rateCheck.status }
      );
    }

    const body = await req.json();
    const parsed = contactSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "সঠিক তথ্য দিন।" },
        { status: 400 }
      );
    }

    const db = createServiceRoleClient();
    const { error } = await db.from("contact_messages").insert({
      sender_name: parsed.data.sender_name,
      phone: parsed.data.phone,
      subject: parsed.data.subject,
      message: parsed.data.message,
      is_read: false,
    });

    if (error) {
      console.error("Contact message insert error:", error);
      return NextResponse.json({ error: "বার্তা পাঠানো যায়নি।" }, { status: 500 });
    }

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: "সার্ভার ত্রুটি ঘটেছে।" }, { status: 500 });
  }
}
