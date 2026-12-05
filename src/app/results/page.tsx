import React from "react";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { ResultsListClient } from "@/components/PublicAcademicViews";

export const revalidate = 30;

export default async function ResultsPage() {
  let exams: Array<{
    id: string;
    academic_year: string;
    class_label: string;
    term_name_bn: string;
    term_name_en?: string | null;
    result_sheet_url?: string | null;
  }> = [];

  try {
    const supabase = createServerSupabaseClient();
    const { data } = await supabase
      .from("exams")
      .select("id, academic_year, class_label, term_name_bn, term_name_en, result_sheet_url")
      .eq("is_published", true)
      .order("created_at", { ascending: false });
    if (data) exams = data;
  } catch {
    // Fallback
  }

  return <ResultsListClient exams={exams} />;
}
