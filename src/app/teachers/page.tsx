import React from "react";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import TeachersListClient from "@/components/TeachersListClient";

export const revalidate = 30;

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
    const supabase = createServerSupabaseClient();
    const { data } = await supabase
      .from("teachers_staff")
      .select(
        "id, category, name_bn, name_en, name_ar, designation_bn, designation_en, qualification_bn, qualification_en, photo_url"
      )
      .eq("is_active", true)
      .order("display_order", { ascending: true });
    if (data) members = data;
  } catch {
    // Fallback
  }

  return <TeachersListClient members={members} />;
}
