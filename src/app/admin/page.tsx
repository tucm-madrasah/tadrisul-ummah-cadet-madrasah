
import React from "react";
import { redirect } from "next/navigation";
import {
  getAuthenticatedAdmin,
  createServiceRoleClient,
  checkServerPermission,
} from "@/lib/supabase/server";
import AdminFullModulesDashboard from "@/components/admin/AdminFullModulesDashboard";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const admin = await getAuthenticatedAdmin();

  if (!admin) {
    redirect("/admin/login");
  }

  // Server-side admin database client
  const db = createServiceRoleClient();
  const isSuperAdmin = admin.roleSlug === "super_admin";

  // Permission checks
  const canReadAdmissions = checkServerPermission(admin, "admissions", "read");
  const canReadStudents = checkServerPermission(admin, "students", "read");
  const canReadMessages = checkServerPermission(admin, "messages", "read");
  const canReadTeachers = checkServerPermission(admin, "teachers", "read");
  const canReadNotices = checkServerPermission(admin, "notices", "read");
  const canReadResults = checkServerPermission(admin, "results", "read");
  const canReadRoutines = checkServerPermission(admin, "routines", "read");
  const canReadAttendance = checkServerPermission(admin, "attendance", "read");
  const canReadGallery = checkServerPermission(admin, "gallery", "read");
  const canReadAcademics = checkServerPermission(admin, "academics", "read");

  // Super Admin can access all dashboard data
  const canLoadAcademicOptions =
    isSuperAdmin ||
    canReadAcademics ||
    canReadStudents ||
    canReadAdmissions;

  const [
    settingsRes,
    admissionsRes,
    studentsRes,
    teachersRes,
    noticesRes,
    examsRes,
    routinesRes,
    attendanceRes,
    galleryRes,
    messagesRes,
    departmentsRes,
    classesRes,
    usersRes,
    rolesRes,
    rolePermsRes,
  ] = await Promise.all([
    db
      .from("site_settings")
      .select("*")
      .eq("id", 1)
      .single(),

    isSuperAdmin || canReadAdmissions
      ? db
          .from("admission_applications")
          .select("*")
          .order("created_at", { ascending: false })
          .limit(100)
      : Promise.resolve({ data: [] }),

    isSuperAdmin || canReadStudents
      ? db
          .from("students")
          .select(
            "*, guardians(father_name, mother_name, guardian_phone, guardian_nid, present_address)"
          )
          .order("created_at", { ascending: false })
          .limit(100)
      : Promise.resolve({ data: [] }),

    isSuperAdmin || canReadTeachers
      ? db
          .from("teachers_staff")
          .select("*")
          .order("display_order", { ascending: true })
          .order("created_at", { ascending: false })
      : Promise.resolve({ data: [] }),

    isSuperAdmin || canReadNotices
      ? db
          .from("notices")
          .select("*")
          .order("published_at", { ascending: false })
      : Promise.resolve({ data: [] }),

    isSuperAdmin || canReadResults
      ? db
          .from("exams")
          .select("*")
          .order("created_at", { ascending: false })
      : Promise.resolve({ data: [] }),

    isSuperAdmin || canReadRoutines
      ? db
          .from("routines")
          .select("*")
          .order("created_at", { ascending: false })
      : Promise.resolve({ data: [] }),

    isSuperAdmin || canReadAttendance
      ? db
          .from("attendance")
          .select("*")
          .order("attendance_date", { ascending: false })
          .limit(50)
      : Promise.resolve({ data: [] }),

    isSuperAdmin || canReadGallery
      ? db
          .from("gallery")
          .select("*")
          .order("display_order", { ascending: true })
      : Promise.resolve({ data: [] }),

    isSuperAdmin || canReadMessages
      ? db
          .from("contact_messages")
          .select("*")
          .order("created_at", { ascending: false })
          .limit(100)
      : Promise.resolve({ data: [] }),

    // FIX: Super Admin must always receive departments
    canLoadAcademicOptions
      ? db
          .from("departments")
          .select("id, slug, name_bn")
          .order("display_order", { ascending: true })
      : Promise.resolve({ data: [] }),

    // FIX: Super Admin must always receive classes
    canLoadAcademicOptions
      ? db
          .from("classes")
          .select("id, department_id, name_bn")
          .order("numeric_level", { ascending: true })
      : Promise.resolve({ data: [] }),

    isSuperAdmin
      ? db
          .from("profiles")
          .select("id, full_name, email, phone, is_active, role_id")
          .order("created_at", { ascending: true })
      : Promise.resolve({ data: [] }),

    isSuperAdmin
      ? db
          .from("roles")
          .select("id, slug, name_bn, name_en")
      : Promise.resolve({ data: [] }),

    isSuperAdmin
      ? db
          .from("role_permissions")
          .select("id, role_id, resource, action")
      : Promise.resolve({ data: [] }),
  ]);
console.log("[DROPDOWN DEBUG]", {
  role: admin.roleSlug,
  departmentsCount: departmentsRes.data?.length,
  departmentsError: departmentsRes.error?.message,
  classesCount: classesRes.data?.length,
  classesError: classesRes.error?.message,
  departments: departmentsRes.data,
});
  return (
    <AdminFullModulesDashboard
      admin={admin}
      settings={settingsRes.data || {}}
      admissions={admissionsRes.data || []}
      students={studentsRes.data || []}
      teachers={teachersRes.data || []}
      notices={noticesRes.data || []}
      exams={examsRes.data || []}
      routines={routinesRes.data || []}
      attendance={attendanceRes.data || []}
      gallery={galleryRes.data || []}
      messages={messagesRes.data || []}
      departments={departmentsRes.data || []}
      classes={classesRes.data || []}
      users={usersRes.data || []}
      roles={rolesRes.data || []}
      rolePermissions={rolePermsRes.data || []}
    />
  );
}
