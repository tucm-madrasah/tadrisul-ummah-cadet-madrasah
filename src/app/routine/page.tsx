import React from "react";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { RoutineListClient } from "@/components/PublicAcademicViews";

export const revalidate = 30;

export default async function RoutinePage() {
  let routines: Array<{
    id: string;
    class_label: string;
    title_bn: string;
    title_en?: string | null;
    routine_file_url: string;
  }> = [];

  try {
    const supabase = createServerSupabaseClient();
    const { data } = await supabase
      .from("routines")
      .select("id, class_label, title_bn, title_en, routine_file_url")
      .eq("is_active", true)
      .order("created_at", { ascending: false });
    if (data) routines = data;
  } catch {
    // Fallback
  }

  return <RoutineListClient routines={routines} />;
}
