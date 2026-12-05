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
    const { data, error } = await db
      .from("teachers_staff")
      .select(
        "id, category, name_bn, name_en, name_ar, designation_bn, designation_en, qualification_bn, qualification_en, photo_url, is_active, is_published"
      )
      .order("display_order", { ascending: true })
      .order("created_at", { ascending: false });

    if (!error && Array.isArray(data)) {
      members = data
        .filter((item) => {
          const activeOk = item.is_active === undefined || item.is_active === null ? true : Boolean(item.is_active);
          const pubOk = item.is_published === undefined || item.is_published === null ? true : Boolean(item.is_published);
          return activeOk && pubOk;
        })
        .map((item) => ({
          id: item.id,
          category: item.category === "staff" ? "staff" : "teacher",
          name_bn: item.name_bn,
          name_en: item.name_en,
          name_ar: item.name_ar,
          designation_bn: item.designation_bn,
          designation_en: item.designation_en,
          qualification_bn: item.qualification_bn,
          qualification_en: item.qualification_en,
          photo_url: item.photo_url,
        }));
    }
  } catch {
    // Fallback
  }

  return <TeachersListClient members={members} />;
}
