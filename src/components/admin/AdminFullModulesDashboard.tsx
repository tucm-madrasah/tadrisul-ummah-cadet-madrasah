"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
  ShieldCheck,
  LogOut,
  CheckCircle2,
  AlertCircle,
  Eye,
  Trash2,
  FileText,
  UserPlus,
  MailOpen,
  Mail,
} from "lucide-react";
import { AuthenticatedAdminContext } from "@/lib/supabase/server";
import {
  logoutAdminAction,
  createStaffUserAction,
  updateUserRoleOrStatusAction,
  toggleRolePermissionAction,
} from "@/app/admin/actions";
import {
  getAdmissionSignedDocsAction,
  updateAdmissionStatusAction,
  deleteAdmissionAction,
  saveStudentAction,
  deleteStudentAction,
  saveTeacherAction,
  toggleTeacherActiveAction,
  deleteTeacherAction,
  saveNoticeAction,
  toggleNoticePublishAction,
  deleteNoticeAction,
  saveExamResultAction,
  toggleExamPublishAction,
  deleteExamAction,
  saveRoutineAction,
  toggleRoutineActiveAction,
  deleteRoutineAction,
  saveAttendanceAction,
  deleteAttendanceAction,
  saveGalleryPhotoAction,
  toggleGalleryPublishAction,
  deleteGalleryPhotoAction,
  updateWebsiteSettingsAction,
  removeHeroSlideAction,
  markContactMessageReadAction,
  deleteContactMessageAction,
} from "@/app/admin/module-actions";

interface FullAdminProps {
  admin: AuthenticatedAdminContext;
  settings: Record<string, unknown>;
  admissions: Array<Record<string, string>>;
  students: Array<Record<string, unknown>>;
  teachers: Array<Record<string, unknown>>;
  notices: Array<Record<string, unknown>>;
  exams: Array<Record<string, unknown>>;
  routines: Array<Record<string, unknown>>;
  attendance: Array<Record<string, unknown>>;
  gallery: Array<Record<string, unknown>>;
  messages: Array<Record<string, unknown>>;
  departments: Array<{ id: string; slug: string; name_bn: string }>;
  classes: Array<{ id: string; department_id: string; name_bn: string }>;
  users: Array<{
    id: string;
    full_name: string;
    email: string;
    phone: string | null;
    is_active: boolean;
    role_id: string;
  }>;
  roles: Array<{
    id: string;
    slug: string;
    name_bn: string;
    name_en: string;
  }>;
  rolePermissions: Array<{
    id: string;
    role_id: string;
    resource: string;
    action: string;
  }>;
}

const PERMISSION_RESOURCES = [
  { key: "admissions", label: "ভর্তি আবেদন (Admissions)" },
  { key: "students", label: "শিক্ষার্থী ও অভিভাবক (Students)" },
  { key: "teachers", label: "শিক্ষক ও কর্মকর্তা (Teachers & Staff)" },
  { key: "notices", label: "নোটিশ বোর্ড (Notices)" },
  { key: "results", label: "পরীক্ষার ফলাফল (Results)" },
  { key: "attendance", label: "হাজিরা রিপোর্ট (Attendance)" },
  { key: "routines", label: "ক্লাস রুটিন (Routines)" },
  { key: "gallery", label: "ফটো গ্যালারি (Gallery)" },
  { key: "messages", label: "অভিভাবকদের বার্তা (Messages)" },
];

const PERMISSION_ACTIONS: Array<{
  key: "read" | "create" | "update" | "approve" | "delete";
  label: string;
}> = [
  { key: "read", label: "দেখা (Read)" },
  { key: "create", label: "তৈরি (Create)" },
  { key: "update", label: "সম্পাদনা (Update)" },
  { key: "approve", label: "অনুমোদন (Approve)" },
  { key: "delete", label: "মুছে ফেলা (Delete)" },
];

export default function AdminFullModulesDashboard(props: FullAdminProps) {
  const { admin } = props;
  const router = useRouter();
  const isSuperAdmin = admin.roleSlug === "super_admin";

  const hasPerm = (resource: string, action: string) =>
    isSuperAdmin ||
    admin.permissions.some((p) => p.resource === resource && p.action === action);

  const [tab, setTab] = useState<
    | "admissions"
    | "students"
    | "teachers"
    | "notices"
    | "results"
    | "routines"
    | "attendance"
    | "gallery"
    | "messages"
    | "settings"
    | "users"
    | "permissions"
  >("admissions");

  const [selectedDeptId, setSelectedDeptId] = useState<string>(
    props.departments[0]?.id || ""
  );
  const [toast, setToast] = useState<{ type: "ok" | "err"; msg: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [signedDocModal, setSignedDocModal] = useState<{
    photo: string | null;
    cert: string | null;
  } | null>(null);

  const notify = (res?: { success?: string; error?: string }) => {
    if (!res) return;
    if (res.error) setToast({ type: "err", msg: res.error });
    else if (res.success) {
      setToast({ type: "ok", msg: res.success });
      router.refresh();
    }
    setTimeout(() => setToast(null), 5000);
  };

  const unreadCount = props.messages.filter((m) => !m.is_read).length;

  const navTabs = [
    { id: "admissions", label: `১. ভর্তি (${props.admissions.length})` },
    { id: "students", label: `২. শিক্ষার্থী ও অভিভাবক (${props.students.length})` },
    { id: "teachers", label: `৩. শিক্ষক ও স্টাফ (${props.teachers.length})` },
    { id: "notices", label: `৪. নোটিশ (${props.notices.length})` },
    { id: "results", label: `৫. ফলাফল (${props.exams.length})` },
    { id: "routines", label: `৬. রুটিন (${props.routines.length})` },
    { id: "attendance", label: `৭. হাজিরা (${props.attendance.length})` },
    { id: "gallery", label: `৮. ফটো গ্যালারি (${props.gallery.length})` },
    { id: "messages", label: `৯. বার্তা ইনবক্স (${unreadCount}/${props.messages.length})` },
    ...(isSuperAdmin
      ? [
          { id: "settings", label: "১০. ওয়েবসাইট সেটিংস" },
          { id: "users", label: `১১. ইউজার ম্যানেজমেন্ট (${props.users.length})` },
          { id: "permissions", label: "১২. পারমিশন ম্যাট্রিক্স" },
        ]
      : []),
  ];

  const permissionForTab: Record<string, string> = {
    admissions: "admissions",
    students: "students",
    teachers: "teachers",
    notices: "notices",
    results: "results",
    routines: "routines",
    attendance: "attendance",
    gallery: "gallery",
    messages: "messages",
  };
  const visibleNavTabs = navTabs.filter((item) => {
    const resource = permissionForTab[item.id];
    return !resource || hasPerm(resource, "read");
  });

  const heroSlides = Array.isArray(props.settings.hero_slides)
    ? (props.settings.hero_slides as string[])
    : [];

const filteredClassesForStudent = (props.classes || []).filter(
    (c) => !selectedDeptId || c.department_id === selectedDeptId
  );
const officeStaffRole = props.roles?.find((r) => r.slug === "office_staff");
  return (
    <div className="max-w-7xl mx-auto px-4 py-10 space-y-6">
      {/* Top Authenticated Bar */}
      <div className="bg-brand-900 text-white rounded-2xl p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand-700 text-xs font-bold">
            <ShieldCheck className="w-3.5 h-3.5 text-amber-300" />
            {admin.roleNameBn} ({admin.roleNameEn})
          </span>
          <h1 className="text-2xl font-bold mt-2">
            তাদরীসুল উম্মাহ ক্যাডেট মাদরাসা — অ্যাডমিন ড্যাশবোর্ড
          </h1>
          <p className="text-xs text-brand-200" dir="ltr">
            {admin.fullName} ({admin.email})
          </p>
        </div>

        <form action={logoutAdminAction}>
          <button
            type="submit"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-semibold cursor-pointer"
          >
            <LogOut className="w-4 h-4" /> লগআউট
          </button>
        </form>
      </div>

      {toast && (
        <div
          className={`p-4 rounded-xl border text-sm font-semibold flex items-center gap-2 ${
            toast.type === "ok"
              ? "bg-emerald-50 border-emerald-200 text-emerald-800"
              : "bg-red-50 border-red-200 text-red-700"
          }`}
        >
          {toast.type === "ok" ? (
            <CheckCircle2 className="w-5 h-5 shrink-0" />
          ) : (
            <AlertCircle className="w-5 h-5 shrink-0" />
          )}
          <span>{toast.msg}</span>
        </div>
      )}

      {/* 12-Module Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-brand-200 pb-4">
        {visibleNavTabs.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id as typeof tab)}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
              tab === t.id
                ? "bg-brand-600 text-white"
                : "bg-white border border-brand-200 text-brand-900 hover:bg-brand-50"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* 1. ADMISSION MANAGEMENT */}
      {tab === "admissions" && (
        <div className="bg-white rounded-2xl border border-brand-200 overflow-x-auto">
          <table className="w-full text-xs sm:text-sm text-start">
            <thead className="bg-brand-100 text-brand-900 font-bold">
              <tr>
                <th className="p-4">আবেদন নং</th>
                <th className="p-4">শিক্ষার্থী ও পিতা</th>
                <th className="p-4">বিভাগ ও শ্রেণি</th>
                <th className="p-4">মোবাইল ও NID</th>
                <th className="p-4">ডকুমেন্ট</th>
                <th className="p-4">অবস্থা ও সিদ্ধান্ত</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-brand-100">
              {props.admissions.map((a) => (
                <tr key={a.id}>
                  <td className="p-4 font-mono font-bold text-brand-700">{a.application_no}</td>
                  <td className="p-4">
                    <p className="font-bold">{a.student_name_bn}</p>
                    <p className="text-xs text-brand-600">
                      পিতা: {a.father_name} | BRN: {a.birth_reg_no}
                    </p>
                  </td>
                  <td className="p-4">
                    {a.department_slug} — {a.applying_class_name} ({a.campus_code})
                  </td>
                  <td className="p-4" dir="ltr">
                    <p>{a.guardian_phone}</p>
                    <p className="text-xs text-brand-600">NID: {a.guardian_nid}</p>
                  </td>
                  <td className="p-4">
                    <button
                      type="button"
                      onClick={async () => {
                        const res = await getAdmissionSignedDocsAction(a.id);
                        if ("error" in res && res.error) notify({ error: res.error });
                        else if ("photoSignedUrl" in res) {
                          setSignedDocModal({
                            photo: res.photoSignedUrl ?? null,
                            cert: res.certSignedUrl ?? null,
                          });
                        }
                      }}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-brand-100 text-brand-800 text-xs font-semibold cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5" /> ফাইল দেখুন
                    </button>
                  </td>
                  <td className="p-4 space-x-1.5">
                    <span className="px-2 py-0.5 rounded bg-brand-50 border border-brand-200 text-xs font-bold">
                      {a.status}
                    </span>
                    {hasPerm("admissions", "update") && (
                      <button
                        type="button"
                        disabled={busy}
                        onClick={async () => {
                          setBusy(true);
                          notify(await updateAdmissionStatusAction({ id: a.id, status: "verified" }));
                          setBusy(false);
                        }}
                        className="px-2 py-1 rounded bg-amber-600 text-white text-xs font-semibold cursor-pointer"
                      >
                        Verify
                      </button>
                    )}
                    {hasPerm("admissions", "approve") && (
                      <button
                        type="button"
                        disabled={busy}
                        onClick={async () => {
                          setBusy(true);
                          notify(await updateAdmissionStatusAction({ id: a.id, status: "approved" }));
                          setBusy(false);
                        }}
                        className="px-2 py-1 rounded bg-emerald-600 text-white text-xs font-semibold cursor-pointer"
                      >
                        Approve
                      </button>
                    )}
                    {isSuperAdmin && (
                      <button
                        type="button"
                        disabled={busy}
                        onClick={async () => {
                          setBusy(true);
                          notify(await deleteAdmissionAction(a.id));
                          setBusy(false);
                        }}
                        className="px-2 py-1 rounded bg-red-600 text-white text-xs font-semibold cursor-pointer"
                      >
                        Delete
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* 2. STUDENT & GUARDIAN MANAGEMENT */}
      {tab === "students" && (
        <div className="grid lg:grid-cols-3 gap-6">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              setBusy(true);
              const f = e.currentTarget;
              const res = await saveStudentAction(new FormData(f));
              notify(res);
              if (!res?.error) {
                f.reset();
                const defaultDept = props.departments[0]?.id || "";
                setSelectedDeptId(defaultDept);
              }
              setBusy(false);
            }}
            className="bg-white rounded-2xl p-6 border border-brand-200 space-y-3 text-sm"
          >
            <h2 className="text-lg font-bold text-brand-900">+ নতুন শিক্ষার্থী ও অভিভাবক যুক্ত</h2>
            <input name="name_bn" required placeholder="শিক্ষার্থীর নাম (বাংলা) *" className="w-full px-3 py-2 rounded-xl border border-brand-200" />
            <input name="name_en" required placeholder="Student Name (English) *" dir="ltr" className="w-full px-3 py-2 rounded-xl border border-brand-200" />
            <input name="birth_reg_no" required placeholder="জন্ম নিবন্ধন নম্বর *" dir="ltr" className="w-full px-3 py-2 rounded-xl border border-brand-200" />
            <input name="date_of_birth" type="date" required className="w-full px-3 py-2 rounded-xl border border-brand-200" />
            <select
              name="department_id"
              required
              value={selectedDeptId}
              onChange={(e) => setSelectedDeptId(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-brand-200 bg-white"
            >
              <option value="">-- বিভাগ নির্বাচন করুন --</option>
              {(props.departments || []).map((d) => (
                <option key={String(d.id)} value={String(d.id)}>
                  {String(d.name_bn || d.name || "")}
                </option>
              ))}
            </select>
            <select
              name="class_id"
              required
              defaultValue=""
              className="w-full px-3 py-2 rounded-xl border border-brand-200 bg-white"
            >
              <option value="" disabled>-- শ্রেণি নির্বাচন করুন --</option>
              {(props.classes || [])
                .filter((c) => !selectedDeptId || String(c.department_id) === String(selectedDeptId))
                .map((c) => (
                  <option key={String(c.id)} value={String(c.id)}>
                    {String(c.name_bn || c.name || "")}
                  </option>
                ))}
            </select>
            <input name="father_name" required placeholder="পিতার নাম *" className="w-full px-3 py-2 rounded-xl border border-brand-200" />
            <input name="mother_name" required placeholder="মাতার নাম *" className="w-full px-3 py-2 rounded-xl border border-brand-200" />
            <input name="guardian_phone" required placeholder="অভিভাবকের মোবাইল (01XXXXXXXXX) *" dir="ltr" className="w-full px-3 py-2 rounded-xl border border-brand-200" />
            <input name="guardian_nid" required placeholder="অভিভাবকের NID নম্বর *" dir="ltr" className="w-full px-3 py-2 rounded-xl border border-brand-200" />
            <input name="present_address" required placeholder="বর্তমান ঠিকানা *" className="w-full px-3 py-2 rounded-xl border border-brand-200" />
            <button type="submit" disabled={busy} className="w-full py-2.5 rounded-xl bg-brand-600 text-white font-semibold cursor-pointer">
              শিক্ষার্থী সংরক্ষণ করুন
            </button>
          </form>

          <div className="lg:col-span-2 bg-white rounded-2xl border border-brand-200 overflow-x-auto">
            <table className="w-full text-xs sm:text-sm text-start">
              <thead className="bg-brand-100 text-brand-900 font-bold">
                <tr>
                  <th className="p-4">আইডি</th>
                  <th className="p-4">শিক্ষার্থী</th>
                  <th className="p-4">অভিভাবক (সুরক্ষিত)</th>
                  <th className="p-4">অবস্থা</th>
                  {isSuperAdmin && <th className="p-4">মুছুন</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-brand-100">
                {props.students.map((st) => {
                  const g = (st.guardians || {}) as Record<string, string>;
                  return (
                    <tr key={String(st.id)}>
                      <td className="p-4 font-mono font-bold text-brand-700">{String(st.student_code)}</td>
                      <td className="p-4">
                        <p className="font-bold">{String(st.name_bn)}</p>
                        <p className="text-xs text-brand-600">BRN: {String(st.birth_reg_no)}</p>
                      </td>
                      <td className="p-4 text-xs">
                        <p className="font-semibold">{g.father_name}</p>
                        <p dir="ltr">{g.guardian_phone} | NID: {g.guardian_nid}</p>
                      </td>
                      <td className="p-4 font-bold text-emerald-700">{String(st.status)}</td>
                      {isSuperAdmin && (
                        <td className="p-4">
                          <button
                            type="button"
                            onClick={async () => notify(await deleteStudentAction(String(st.id)))}
                            className="text-red-600 cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 3. TEACHER & STAFF MANAGEMENT */}
      {tab === "teachers" && (
        <div className="grid lg:grid-cols-3 gap-6">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              setBusy(true);
              const f = e.currentTarget;
              notify(await saveTeacherAction(new FormData(f)));
              f.reset();
              setBusy(false);
            }}
            className="bg-white rounded-2xl p-6 border border-brand-200 space-y-3 text-sm"
          >
            <h2 className="text-lg font-bold text-brand-900">+ শিক্ষক / কর্মকর্তা যুক্ত করুন</h2>
            <select name="category" className="w-full px-3 py-2 rounded-xl border border-brand-200 bg-white">
              <option value="teacher">শিক্ষক (Teacher)</option>
              <option value="staff">কর্মকর্তা / স্টাফ (Staff)</option>
            </select>
            <input name="name_bn" required placeholder="পূর্ণ নাম (বাংলায়) *" className="w-full px-3 py-2 rounded-xl border border-brand-200" />
            <input name="name_en" placeholder="Full Name (English)" dir="ltr" className="w-full px-3 py-2 rounded-xl border border-brand-200" />
            <input name="designation_bn" required placeholder="পদবি (বাংলায়) *" className="w-full px-3 py-2 rounded-xl border border-brand-200" />
            <input name="qualification_bn" required placeholder="শিক্ষাগত যোগ্যতা *" className="w-full px-3 py-2 rounded-xl border border-brand-200" />
            <input name="display_order" type="number" defaultValue={0} placeholder="ক্রম (Order)" className="w-full px-3 py-2 rounded-xl border border-brand-200" />
            <input name="photo" type="file" accept="image/jpeg,image/png,image/webp" className="text-xs" />
            <button type="submit" disabled={busy} className="w-full py-2.5 rounded-xl bg-brand-600 text-white font-semibold cursor-pointer">
              সংরক্ষণ করুন
            </button>
          </form>

          <div className="lg:col-span-2 bg-white rounded-2xl p-6 border border-brand-200 divide-y divide-brand-100">
            {props.teachers.map((t) => (
              <div key={String(t.id)} className="py-3.5 flex items-center justify-between gap-4">
                <div>
                  <p className="font-bold text-brand-900 text-sm">
                    {String(t.name_bn)}{" "}
                    <span className="text-xs text-brand-600">
                      ({t.category === "teacher" ? "শিক্ষক" : "স্টাফ"})
                    </span>
                  </p>
                  <p className="text-xs text-brand-700">
                    {String(t.designation_bn)} • {String(t.qualification_bn)}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={async () =>
                      notify(await toggleTeacherActiveAction(String(t.id), !t.is_active))
                    }
                    className={`px-2.5 py-1 rounded text-xs font-bold cursor-pointer ${
                      t.is_active ? "bg-emerald-100 text-emerald-800" : "bg-gray-200 text-gray-700"
                    }`}
                  >
                    {t.is_active ? "Published" : "Unpublished"}
                  </button>
                  {isSuperAdmin && (
                    <button
                      type="button"
                      onClick={async () => notify(await deleteTeacherAction(String(t.id)))}
                      className="text-red-600 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 4. NOTICE MANAGEMENT */}
      {tab === "notices" && (
        <div className="grid lg:grid-cols-3 gap-6">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              setBusy(true);
              const f = e.currentTarget;
              notify(await saveNoticeAction(new FormData(f)));
              f.reset();
              setBusy(false);
            }}
            className="bg-white rounded-2xl p-6 border border-brand-200 space-y-3 text-sm"
          >
            <h2 className="text-lg font-bold text-brand-900">+ নতুন নোটিশ প্রকাশ</h2>
            <input name="title_bn" required placeholder="নোটিশের শিরোনাম (বাংলা) *" className="w-full px-3 py-2 rounded-xl border border-brand-200" />
            <input name="title_en" placeholder="Notice Title (English)" dir="ltr" className="w-full px-3 py-2 rounded-xl border border-brand-200" />
            <input name="category" defaultValue="সাধারণ বিজ্ঞপ্তি" placeholder="ক্যাটাগরি" className="w-full px-3 py-2 rounded-xl border border-brand-200" />
            <textarea name="content_bn" rows={4} required placeholder="বিস্তারিত বিবরণ (বাংলা) *" className="w-full px-3 py-2 rounded-xl border border-brand-200" />
            <label className="flex items-center gap-2 text-xs font-bold">
              <input name="is_pinned" type="checkbox" /> শীর্ষে পিন করুন (Pinned)
            </label>
            <input name="attachment" type="file" accept="application/pdf,image/jpeg,image/png,image/webp" className="text-xs" />
            <button type="submit" disabled={busy} className="w-full py-2.5 rounded-xl bg-brand-600 text-white font-semibold cursor-pointer">
              নোটিশ প্রকাশ করুন
            </button>
          </form>

          <div className="lg:col-span-2 bg-white rounded-2xl p-6 border border-brand-200 divide-y divide-brand-100">
            {props.notices.map((n) => (
              <div key={String(n.id)} className="py-3.5 flex items-center justify-between gap-4">
                <div>
                  <p className="text-xs text-brand-600">{String(n.published_at)} • {String(n.category)}</p>
                  <p className="font-bold text-brand-900 text-sm">{String(n.title_bn)}</p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={async () =>
                      notify(await toggleNoticePublishAction(String(n.id), !n.is_published))
                    }
                    className={`px-2.5 py-1 rounded text-xs font-bold cursor-pointer ${
                      n.is_published ? "bg-emerald-100 text-emerald-800" : "bg-gray-200 text-gray-700"
                    }`}
                  >
                    {n.is_published ? "Published" : "Unpublished"}
                  </button>
                  {isSuperAdmin && (
                    <button
                      type="button"
                      onClick={async () => notify(await deleteNoticeAction(String(n.id)))}
                      className="text-red-600 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 5. RESULTS MANAGEMENT */}
      {tab === "results" && (
        <div className="grid lg:grid-cols-3 gap-6">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              setBusy(true);
              const f = e.currentTarget;
              notify(await saveExamResultAction(new FormData(f)));
              f.reset();
              setBusy(false);
            }}
            className="bg-white rounded-2xl p-6 border border-brand-200 space-y-3 text-sm"
          >
            <h2 className="text-lg font-bold text-brand-900">+ পরীক্ষার ফলাফল প্রকাশ</h2>
            <input name="academic_year" defaultValue="2026" required placeholder="শিক্ষাবর্ষ *" className="w-full px-3 py-2 rounded-xl border border-brand-200" />
            <input name="class_label" required placeholder="শ্রেণি (যেমন: পঞ্চম শ্রেণি) *" className="w-full px-3 py-2 rounded-xl border border-brand-200" />
            <input name="term_name_bn" required placeholder="পরীক্ষার নাম (যেমন: বার্ষিক পরীক্ষা ২০২৬) *" className="w-full px-3 py-2 rounded-xl border border-brand-200" />
            <input name="result_sheet" type="file" accept="application/pdf,image/jpeg,image/png,image/webp" className="text-xs" />
            <button type="submit" disabled={busy} className="w-full py-2.5 rounded-xl bg-brand-600 text-white font-semibold cursor-pointer">
              ফলাফল প্রকাশ করুন
            </button>
          </form>

          <div className="lg:col-span-2 bg-white rounded-2xl p-6 border border-brand-200 divide-y divide-brand-100">
            {props.exams.map((ex) => (
              <div key={String(ex.id)} className="py-3.5 flex items-center justify-between gap-4">
                <div>
                  <p className="text-xs text-brand-600">{String(ex.academic_year)} • {String(ex.class_label)}</p>
                  <p className="font-bold text-brand-900 text-sm">{String(ex.term_name_bn)}</p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={async () =>
                      notify(await toggleExamPublishAction(String(ex.id), !ex.is_published))
                    }
                    className={`px-2.5 py-1 rounded text-xs font-bold cursor-pointer ${
                      ex.is_published ? "bg-emerald-100 text-emerald-800" : "bg-gray-200 text-gray-700"
                    }`}
                  >
                    {ex.is_published ? "Published" : "Unpublished"}
                  </button>
                  {isSuperAdmin && (
                    <button
                      type="button"
                      onClick={async () => notify(await deleteExamAction(String(ex.id)))}
                      className="text-red-600 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 6. ROUTINE MANAGEMENT */}
      {tab === "routines" && (
        <div className="grid lg:grid-cols-3 gap-6">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              setBusy(true);
              const f = e.currentTarget;
              notify(await saveRoutineAction(new FormData(f)));
              f.reset();
              setBusy(false);
            }}
            className="bg-white rounded-2xl p-6 border border-brand-200 space-y-3 text-sm"
          >
            <h2 className="text-lg font-bold text-brand-900">+ ক্লাস রুটিন প্রকাশ</h2>
            <input name="academic_year" defaultValue="2026" required className="w-full px-3 py-2 rounded-xl border border-brand-200" />
            <input name="class_label" required placeholder="শ্রেণি / বিভাগ *" className="w-full px-3 py-2 rounded-xl border border-brand-200" />
            <input name="title_bn" required placeholder="রুটিন শিরোনাম *" className="w-full px-3 py-2 rounded-xl border border-brand-200" />
            <input name="routine_file" type="file" required accept="application/pdf,image/jpeg,image/png,image/webp" className="text-xs" />
            <button type="submit" disabled={busy} className="w-full py-2.5 rounded-xl bg-brand-600 text-white font-semibold cursor-pointer">
              রুটিন আপলোড করুন
            </button>
          </form>

          <div className="lg:col-span-2 bg-white rounded-2xl p-6 border border-brand-200 divide-y divide-brand-100">
            {props.routines.map((rt) => (
              <div key={String(rt.id)} className="py-3.5 flex items-center justify-between gap-4">
                <div>
                  <p className="text-xs text-brand-600">{String(rt.class_label)}</p>
                  <p className="font-bold text-brand-900 text-sm">{String(rt.title_bn)}</p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={async () =>
                      notify(await toggleRoutineActiveAction(String(rt.id), !rt.is_active))
                    }
                    className={`px-2.5 py-1 rounded text-xs font-bold cursor-pointer ${
                      rt.is_active ? "bg-emerald-100 text-emerald-800" : "bg-gray-200 text-gray-700"
                    }`}
                  >
                    {rt.is_active ? "Published" : "Unpublished"}
                  </button>
                  {isSuperAdmin && (
                    <button
                      type="button"
                      onClick={async () => notify(await deleteRoutineAction(String(rt.id)))}
                      className="text-red-600 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 7. ATTENDANCE MANAGEMENT */}
      {tab === "attendance" && (
        <div className="grid lg:grid-cols-3 gap-6">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              setBusy(true);
              const f = e.currentTarget;
              notify(await saveAttendanceAction(new FormData(f)));
              f.reset();
              setBusy(false);
            }}
            className="bg-white rounded-2xl p-6 border border-brand-200 space-y-3 text-sm"
          >
            <h2 className="text-lg font-bold text-brand-900">+ দৈনিক হাজিরা রিপোর্ট</h2>
            <input name="attendance_date" type="date" required defaultValue={new Date().toISOString().slice(0, 10)} className="w-full px-3 py-2 rounded-xl border border-brand-200" />
            <input name="class_label" required placeholder="শ্রেণি (যেমন: সকল শ্রেণি / পঞ্চম শ্রেণি) *" className="w-full px-3 py-2 rounded-xl border border-brand-200" />
            <input name="total_students" type="number" required min={1} placeholder="মোট শিক্ষার্থী *" className="w-full px-3 py-2 rounded-xl border border-brand-200" />
            <input name="present_students" type="number" required min={0} placeholder="উপস্থিত শিক্ষার্থী *" className="w-full px-3 py-2 rounded-xl border border-brand-200" />
            <input name="sheet_file" type="file" accept="application/pdf,image/jpeg,image/png,image/webp" className="text-xs" />
            <button type="submit" disabled={busy} className="w-full py-2.5 rounded-xl bg-brand-600 text-white font-semibold cursor-pointer">
              হাজিরা প্রকাশ করুন
            </button>
          </form>

          <div className="lg:col-span-2 bg-white rounded-2xl p-6 border border-brand-200 divide-y divide-brand-100">
            {props.attendance.map((att) => (
              <div key={String(att.id)} className="py-3.5 flex items-center justify-between">
                <div>
                  <p className="text-xs text-brand-600">{String(att.attendance_date)} • {String(att.class_label)}</p>
                  <p className="font-bold text-brand-900 text-sm">
                    মোট: {String(att.total_students)} | উপস্থিত: {String(att.present_students)} | অনুপস্থিত: {String(att.absent_students)}
                  </p>
                </div>
                {isSuperAdmin && (
                  <button
                    type="button"
                    onClick={async () => notify(await deleteAttendanceAction(String(att.id)))}
                    className="text-red-600 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 8. GALLERY MANAGEMENT (PHOTOS-ONLY) */}
      {tab === "gallery" && (
        <div className="grid lg:grid-cols-3 gap-6">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              setBusy(true);
              const f = e.currentTarget;
              notify(await saveGalleryPhotoAction(new FormData(f)));
              f.reset();
              setBusy(false);
            }}
            className="bg-white rounded-2xl p-6 border border-brand-200 space-y-3 text-sm"
          >
            <h2 className="text-lg font-bold text-brand-900">+ ফটো গ্যালারিতে ছবি আপলোড</h2>
            <input name="title_bn" required placeholder="ছবির ক্যাপশন *" className="w-full px-3 py-2 rounded-xl border border-brand-200" />
            <select name="category" className="w-full px-3 py-2 rounded-xl border border-brand-200 bg-white">
              <option value="campus">ক্যাম্পাস (Campus)</option>
              <option value="academic">একাডেমিক ও হিফজ</option>
              <option value="events">অনুষ্ঠান ও পুরস্কার</option>
            </select>
            <input name="photo" type="file" required accept="image/jpeg,image/png,image/webp" className="text-xs" />
            <button type="submit" disabled={busy} className="w-full py-2.5 rounded-xl bg-brand-600 text-white font-semibold cursor-pointer">
              ছবি আপলোড করুন
            </button>
          </form>

          <div className="lg:col-span-2 grid grid-cols-2 sm:grid-cols-3 gap-4">
            {props.gallery.map((g) => (
              <div key={String(g.id)} className="rounded-xl overflow-hidden border border-brand-200 bg-white">
                <img src={String(g.media_url)} alt={String(g.title_bn)} className="w-full h-32 object-cover" />
                <div className="p-2.5 space-y-1.5">
                  <p className="text-xs font-bold truncate">{String(g.title_bn)}</p>
                  <div className="flex items-center justify-between">
                    <button
                      type="button"
                      onClick={async () =>
                        notify(await toggleGalleryPublishAction(String(g.id), !g.is_published))
                      }
                      className="text-[11px] font-bold text-brand-600 cursor-pointer"
                    >
                      {g.is_published ? "Published" : "Unpublished"}
                    </button>
                    {isSuperAdmin && (
                      <button
                        type="button"
                        onClick={async () => notify(await deleteGalleryPhotoAction(String(g.id)))}
                        className="text-red-600 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 9. CONTACT MESSAGES INBOX (Read, Mark as Read, Delete) */}
      {tab === "messages" && (
        <div className="bg-white rounded-2xl p-6 border border-brand-200 space-y-4">
          <h2 className="text-lg font-bold text-brand-900">
            অভিভাবক ও দর্শকদের বার্তা ইনবক্স ({props.messages.length})
          </h2>

          {props.messages.length === 0 ? (
            <p className="text-sm text-brand-700 py-8 text-center">কোনো বার্তা এখনো জমা পড়েনি।</p>
          ) : (
            <div className="divide-y divide-brand-100">
              {props.messages.map((m) => {
                const isRead = Boolean(m.is_read);
                return (
                  <div
                    key={String(m.id)}
                    className={`py-4 flex flex-col sm:flex-row sm:items-start justify-between gap-4 ${
                      isRead ? "opacity-80" : "bg-brand-50/60 px-4 rounded-xl"
                    }`}
                  >
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-brand-600">
                        <span className="font-bold text-brand-900">{String(m.sender_name)}</span>
                        <span dir="ltr">({String(m.phone)})</span>
                        <span>• {String(m.created_at).slice(0, 10)}</span>
                        {!isRead && (
                          <span className="px-2 py-0.5 rounded bg-amber-100 text-amber-800 font-bold">
                            নতুন (Unread)
                          </span>
                        )}
                      </div>
                      <p className="font-bold text-sm text-brand-900">{String(m.subject)}</p>
                      <p className="text-xs sm:text-sm text-brand-800 whitespace-pre-line">
                        {String(m.message)}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {hasPerm("messages", "update") && (
                        <button
                          type="button"
                          disabled={busy}
                          onClick={async () => {
                            setBusy(true);
                            notify(await markContactMessageReadAction(String(m.id), !isRead));
                            setBusy(false);
                          }}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-brand-200 bg-white hover:bg-brand-50 text-xs font-semibold cursor-pointer"
                        >
                          {isRead ? (
                            <>
                              <Mail className="w-3.5 h-3.5" /> Unread করুন
                            </>
                          ) : (
                            <>
                              <MailOpen className="w-3.5 h-3.5 text-emerald-700" /> Read চিহ্নিত করুন
                            </>
                          )}
                        </button>
                      )}
                      {hasPerm("messages", "delete") && (
                        <button
                          type="button"
                          disabled={busy}
                          onClick={async () => {
                            setBusy(true);
                            notify(await deleteContactMessageAction(String(m.id)));
                            setBusy(false);
                          }}
                          className="p-2 text-red-600 hover:bg-red-50 rounded-lg cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* 10. WEBSITE SETTINGS (SUPER ADMIN ONLY) */}
      {tab === "settings" && isSuperAdmin && (
        <div className="grid md:grid-cols-2 gap-6">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              setBusy(true);
              notify(await updateWebsiteSettingsAction(new FormData(e.currentTarget)));
              setBusy(false);
            }}
            className="bg-white rounded-2xl p-6 border border-brand-200 space-y-4 text-sm"
          >
            <h2 className="text-lg font-bold text-brand-900">ব্র্যান্ডিং, হিরো ও নেতৃবৃন্দের ছবি</h2>

            <div>
              <label className="block text-xs font-bold text-brand-800 mb-1">হিরো ব্যাকগ্রাউন্ড মোড</label>
              <select
                name="hero_mode"
                defaultValue={String(props.settings.hero_mode || "slider")}
                className="w-full px-3 py-2 rounded-xl border border-brand-200 bg-white"
              >
                <option value="slider">একাধিক ছবি স্লাইডার (Slider)</option>
                <option value="video">ব্যাকগ্রাউন্ড ভিডিও (Video)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-brand-800 mb-1">প্রতিষ্ঠানের Logo আপলোড</label>
              <input name="logo_file" type="file" accept="image/jpeg,image/png,image/webp" className="text-xs" />
            </div>

            <div>
              <label className="block text-xs font-bold text-brand-800 mb-1">প্রতিষ্ঠাতা চেয়ারম্যানের ছবি</label>
              <input name="chairman_file" type="file" accept="image/jpeg,image/png,image/webp" className="text-xs" />
            </div>

            <div>
              <label className="block text-xs font-bold text-brand-800 mb-1">অধ্যক্ষ মহোদয়ের ছবি</label>
              <input name="principal_file" type="file" accept="image/jpeg,image/png,image/webp" className="text-xs" />
            </div>

            <div>
              <label className="block text-xs font-bold text-brand-800 mb-1">নতুন হিরো স্লাইডার ছবি যুক্ত</label>
              <input name="hero_slide_file" type="file" accept="image/jpeg,image/png,image/webp" className="text-xs" />
            </div>

            <div>
              <label className="block text-xs font-bold text-brand-800 mb-1">হিরো MP4 ভিডিও আপলোড</label>
              <input name="hero_video_file" type="file" accept="video/mp4,video/webm" className="text-xs" />
            </div>

            <label className="flex items-center gap-2 text-xs font-bold">
              <input
                name="admission_open"
                type="checkbox"
                defaultChecked={Boolean(props.settings.admission_open ?? true)}
              />
              অনলাইন ভর্তি কার্যক্রম চালু রাখুন
            </label>

            <button type="submit" disabled={busy} className="px-6 py-2.5 rounded-xl bg-brand-600 text-white font-semibold cursor-pointer">
              সেটিংস সংরক্ষণ করুন
            </button>
          </form>

          <div className="bg-white rounded-2xl p-6 border border-brand-200 space-y-4">
            <h2 className="text-lg font-bold text-brand-900">বর্তমান হিরো স্লাইডসমূহ ({heroSlides.length})</h2>
            <div className="grid grid-cols-2 gap-3">
              {heroSlides.map((url, i) => (
                <div key={i} className="relative rounded-xl overflow-hidden border border-brand-200">
                  <img src={url} alt={`Slide ${i + 1}`} className="w-full h-28 object-cover" />
                  <button
                    type="button"
                    onClick={async () => notify(await removeHeroSlideAction(url))}
                    className="absolute top-2 right-2 px-2 py-1 rounded bg-red-600 text-white text-[11px] font-bold cursor-pointer"
                  >
                    মুছুন
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 11. USER MANAGEMENT (SUPER ADMIN ONLY) */}
      {tab === "users" && isSuperAdmin && (
        <div className="grid lg:grid-cols-3 gap-6">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              setBusy(true);
              const f = e.currentTarget;
              notify(await createStaffUserAction(new FormData(f)));
              f.reset();
              setBusy(false);
            }}
            className="bg-white rounded-2xl p-6 border border-brand-200 space-y-3 text-sm"
          >
            <h2 className="text-lg font-bold text-brand-900 flex items-center gap-2">
              <UserPlus className="w-5 h-5 text-brand-600" />
              <span>নতুন অ্যাডমিন / স্টাফ তৈরি</span>
            </h2>
            <input name="fullName" required placeholder="পূর্ণ নাম *" className="w-full px-3.5 py-2 rounded-xl border border-brand-200" />
            <input name="email" type="email" required placeholder="ইমেইল ঠিকানা *" dir="ltr" className="w-full px-3.5 py-2 rounded-xl border border-brand-200" />
            <input name="phone" type="tel" placeholder="মোবাইল নম্বর" dir="ltr" className="w-full px-3.5 py-2 rounded-xl border border-brand-200" />
            <input name="password" type="password" required minLength={8} placeholder="পাসওয়ার্ড (কমপক্ষে ৮ অক্ষর) *" dir="ltr" className="w-full px-3.5 py-2 rounded-xl border border-brand-200" />
            <select name="roleSlug" className="w-full px-3.5 py-2 rounded-xl border border-brand-200 bg-white">
              <option value="office_staff">Office Staff (অফিস স্টাফ)</option>
              <option value="super_admin">Super Admin (সুপার অ্যাডমিন)</option>
            </select>
            <button type="submit" disabled={busy} className="w-full py-2.5 rounded-xl bg-brand-600 text-white font-semibold cursor-pointer">
              অ্যাকাউন্ট তৈরি করুন
            </button>
          </form>

          <div className="lg:col-span-2 bg-white rounded-2xl border border-brand-200 overflow-x-auto">
            <table className="w-full text-xs sm:text-sm text-start">
              <thead className="bg-brand-100 text-brand-900 font-bold">
                <tr>
                  <th className="p-4">নাম ও ইমেইল</th>
                  <th className="p-4">রোল</th>
                  <th className="p-4">অবস্থা</th>
                  <th className="p-4">নিয়ন্ত্রণ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-brand-100">
                {props.users.map((u) => {
                  const isSelf = u.id === admin.userId;
                  return (
                    <tr key={u.id}>
                      <td className="p-4">
                        <p className="font-bold text-brand-900">{u.full_name}</p>
                        <p className="text-xs text-brand-600" dir="ltr">{u.email}</p>
                      </td>
                      <td className="p-4">
                        <select
                          disabled={isSelf || busy}
                          value={u.role_id}
                          onChange={async (e) => {
                            setBusy(true);
                            notify(
                              await updateUserRoleOrStatusAction({
                                targetUserId: u.id,
                                roleId: e.target.value,
                              })
                            );
                            setBusy(false);
                          }}
                          className="px-2.5 py-1.5 rounded-lg border border-brand-200 text-xs bg-white disabled:opacity-60"
                        >
                          {props.roles
                            .filter((r) => r.slug !== "teacher")
                            .map((r) => (
                              <option key={r.id} value={r.id}>{r.name_bn}</option>
                            ))}
                        </select>
                      </td>
                      <td className="p-4">
                        <span
                          className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                            u.is_active ? "bg-emerald-100 text-emerald-800" : "bg-red-100 text-red-800"
                          }`}
                        >
                          {u.is_active ? "Active" : "Suspended"}
                        </span>
                      </td>
                      <td className="p-4">
                        {isSelf ? (
                          <span className="text-xs text-brand-500">বর্তমান সেশন</span>
                        ) : (
                          <button
                            type="button"
                            disabled={busy}
                            onClick={async () => {
                              setBusy(true);
                              notify(
                                await updateUserRoleOrStatusAction({
                                  targetUserId: u.id,
                                  isActive: !u.is_active,
                                })
                              );
                              setBusy(false);
                            }}
                            className="px-3 py-1 rounded-lg border border-brand-300 hover:bg-brand-50 text-xs font-semibold cursor-pointer"
                          >
                            {u.is_active ? "নিষ্ক্রিয় করুন" : "সক্রিয় করুন"}
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 12. PERMISSION MATRIX (SUPER ADMIN ONLY) */}
      {tab === "permissions" && isSuperAdmin && officeStaffRole && (
        <div className="bg-white rounded-2xl p-6 sm:p-8 border border-brand-200 space-y-5">
          <div>
            <h2 className="text-xl font-bold text-brand-900">
              Office Staff (অফিস স্টাফ) পারমিশন ম্যাট্রিক্স
            </h2>
            <p className="text-xs text-brand-700 mt-1">
              এখানে যেকোনো পরিবর্তন সরাসরি PostgreSQL `role_permissions` টেবিল এবং Row Level Security (RLS)-এ কার্যকর হয়। Super Admin ছাড়া কেউ অনুমতি পরিবর্তন করতে পারবেন না।
            </p>
          </div>

          <div className="overflow-x-auto border border-brand-200 rounded-xl">
            <table className="w-full text-xs sm:text-sm text-start">
              <thead className="bg-brand-100 text-brand-900 font-bold">
                <tr>
                  <th className="p-4">মডিউল / রিসোর্স</th>
                  {PERMISSION_ACTIONS.map((act) => (
                    <th key={act.key} className="p-4 text-center">{act.label}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-brand-100">
                {PERMISSION_RESOURCES.map((resItem) => (
                  <tr key={resItem.key}>
                    <td className="p-4 font-semibold text-brand-900">{resItem.label}</td>
                    {PERMISSION_ACTIONS.map((act) => {
                      const hasMatrixPerm = props.rolePermissions.some(
                        (rp) =>
                          rp.role_id === officeStaffRole.id &&
                          rp.resource === resItem.key &&
                          rp.action === act.key
                      );
                      return (
                        <td key={act.key} className="p-4 text-center">
                          <input
                            type="checkbox"
                            checked={hasMatrixPerm}
                            disabled={busy}
                            onChange={async (e) => {
                              setBusy(true);
                              notify(
                                await toggleRolePermissionAction({
                                  roleId: officeStaffRole.id,
                                  resource: resItem.key,
                                  action: act.key,
                                  enabled: e.target.checked,
                                })
                              );
                              setBusy(false);
                            }}
                            className="w-4 h-4 accent-brand-600 cursor-pointer"
                          />
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Signed Private Admission Documents Modal */}
      {signedDocModal && (
        <div
          className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4"
          onClick={() => setSignedDocModal(null)}
        >
          <div
            className="bg-white rounded-2xl p-6 max-w-2xl w-full space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-between items-center border-b pb-3">
              <h3 className="font-bold text-brand-900">সংযুক্ত ভর্তি ডকুমেন্ট (Private Signed URL)</h3>
              <button
                type="button"
                onClick={() => setSignedDocModal(null)}
                className="px-3 py-1 rounded bg-brand-100 text-xs font-bold cursor-pointer"
              >
                বন্ধ করুন ✕
              </button>
            </div>
            <div className="grid sm:grid-cols-2 gap-4 text-xs">
              <div>
                <p className="font-bold mb-2">শিক্ষার্থীর ছবি:</p>
                {signedDocModal.photo ? (
                  <img src={signedDocModal.photo} alt="Student" className="max-h-60 rounded-xl border" />
                ) : (
                  <p className="text-brand-600">সংযুক্ত করা হয়নি</p>
                )}
              </div>
              <div>
                <p className="font-bold mb-2">জন্ম নিবন্ধন সনদ:</p>
                {signedDocModal.cert ? (
                  <a
                    href={signedDocModal.cert}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-brand-600 text-white font-semibold"
                  >
                    <FileText className="w-4 h-4" /> সনদ ওপেন করুন (৫ মিনিট মেয়াদ)
                  </a>
                ) : (
                  <p className="text-brand-600">সংযুক্ত করা হয়নি</p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
