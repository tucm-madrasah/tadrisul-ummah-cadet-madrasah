import React from "react";
import { createServiceRoleClient } from "@/lib/supabase/server";
import TeachersListClient from "@/components/TeachersListClient";

export const dynamic = "force-dynamic";

export default async function TeachersPage() {
  let members: Array<{
    id: string;
    category: "teacher" | "staff";
    name_bn: string;
    name_en?: string | null;
    name_ar?: string | null;
    designation_bn: string;
    designation_en?: string | null;
    qualification_bn: string;
    qualification_en?: string | null;
    photo_url?: string | null;
  }> = [];

  try {
    const db = createServiceRoleClient();
    const { data, error } = await db.from("teachers_staff").select("*");

    if (!error && Array.isArray(data)) {
      members = data.map((row: Record<string, unknown>) => ({
        id: String(row.id ?? Math.random()),
        category: row.category === "staff" ? "staff" : "teacher",
        name_bn: String(row.name_bn ?? row.full_name_bn ?? row.name ?? ""),
        name_en: row.name_en ? String(row.name_en) : null,
        name_ar: row.name_ar ? String(row.name_ar) : null,
        designation_bn: String(row.designation_bn ?? row.designation ?? ""),
        designation_en: row.designation_en ? String(row.designation_en) : null,
        qualification_bn: String(row.qualification_bn ?? row.qualification ?? ""),
        qualification_en: row.qualification_en ? String(row.qualification_en) : null,
        photo_url: row.photo_url ? String(row.photo_url) : null,
      }));
    }
  } catch (err) {
    console.error("TeachersPage error:", err);
  }

  return <TeachersListClient members={members} />;
}
