import React from "react";
import { createServiceRoleClient } from "@/lib/supabase/server";
import { AttendanceListClient } from "@/components/PublicAcademicViews";

export const dynamic = "force-dynamic";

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
    const db = createServiceRoleClient();
    const { data, error } = await db
      .from("attendance")
      .select("*")
      .order("attendance_date", { ascending: false })
      .order("created_at", { ascending: false })
      .limit(50);

    if (!error && Array.isArray(data)) {
      records = data.map((row: Record<string, unknown>) => ({
        id: String(row.id ?? Math.random()),
        attendance_date: String(row.attendance_date ?? row.date ?? ""),
        class_label: String(row.class_label ?? row.class_name ?? "সকল শ্রেণী"),
        total_students: Number(row.total_students ?? 0),
        present_students: Number(row.present_students ?? 0),
        absent_students: Number(row.absent_students ?? 0),
        sheet_file_url: row.sheet_file_url
          ? String(row.sheet_file_url)
          : row.file_url
          ? String(row.file_url)
          : null,
      }));
    }
  } catch (err) {
    console.error("AttendancePage load error:", err);
  }

  return <AttendanceListClient records={records} />;
}
