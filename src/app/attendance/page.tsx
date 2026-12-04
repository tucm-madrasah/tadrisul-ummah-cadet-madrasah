import React from "react";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { AttendanceListClient } from "@/components/PublicAcademicViews";

export const revalidate = 30;

export default async function AttendancePage() {
  let records: Array<{
    id: string;
    attendance_date: string;
    class_label: string;
    total_students: number;
    present_students: number;
    absent_students: number;
    sheet_file_url?: string | null;
  }> = [];

  try {
    const supabase = createServerSupabaseClient();
    const { data } = await supabase
      .from("attendance")
      .select(
        "id, attendance_date, class_label, total_students, present_students, absent_students, sheet_file_url"
      )
      .is("student_id", null)
      .order("attendance_date", { ascending: false })
      .limit(30);
    if (data) records = data;
  } catch {
    // Fallback
  }

  return <AttendanceListClient records={records} />;
}
