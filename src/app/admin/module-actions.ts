"use server";

import { revalidatePath } from "next/cache";
import {
  createServerSupabaseClient,
  createServiceRoleClient,
  getAuthenticatedAdmin,
  checkServerPermission,
} from "@/lib/supabase/server";
import {
  uploadFileToSupabaseStorage,
  removeFileFromSupabaseStorage,
  extractPublicStoragePath,
  createPrivateSignedUrl,
} from "@/lib/supabase/storage";

function revalidateAllPublic() {
  const paths = [
    "/",
    "/about",
    "/administration",
    "/academics",
    "/teachers",
    "/admission",
    "/notices",
    "/results",
    "/attendance",
    "/routine",
    "/gallery",
    "/admin",
  ];
  paths.forEach((p) => revalidatePath(p));
}

// ============================================================================
// MODULE 1: ADMISSION MANAGEMENT
// ============================================================================
export async function getAdmissionSignedDocsAction(admissionId: string) {
  const admin = await getAuthenticatedAdmin();
  if (!checkServerPermission(admin, "admissions", "read")) {
    return { error: "অনুমতি নেই (Unauthorized)।" };
  }

  const serviceClient = createServiceRoleClient();
  const { data: app } = await serviceClient
    .from("admission_applications")
    .select("student_photo_path, birth_cert_path")
    .eq("id", admissionId)
    .single();

  if (!app) return { error: "আবেদনটি পাওয়া যায়নি।" };

  const [photoSignedUrl, certSignedUrl] = await Promise.all([
    createPrivateSignedUrl(app.student_photo_path, 300),
    createPrivateSignedUrl(app.birth_cert_path, 300),
  ]);

  return { photoSignedUrl, certSignedUrl };
}

export async function updateAdmissionStatusAction(payload: {
  id: string;
  status: "pending" | "verified" | "approved" | "rejected";
  adminRemarks?: string;
}) {
  const admin = await getAuthenticatedAdmin();
  const requiredAction = payload.status === "approved" ? "approve" : "update";
  if (!admin || !checkServerPermission(admin, "admissions", requiredAction)) {
    return { error: "এই পরিবর্তনের জন্য আপনার অনুমতি নেই।" };
  }

  const serviceClient = createServiceRoleClient();

  if (payload.status === "approved") {
    const { data: app, error: fetchErr } = await serviceClient
      .from("admission_applications")
      .select("*")
      .eq("id", payload.id)
      .single();

    if (fetchErr || !app) {
      return { error: "ভর্তি আবেদনটি খুঁজে পাওয়া যায়নি।" };
    }

    const { data: dept, error: deptErr } = await serviceClient
      .from("departments")
      .select("id, slug")
      .eq("slug", app.department_slug)
      .single();

    if (deptErr || !dept) {
      return {
        error: `নির্বাচিত বিভাগ ('${app.department_slug}') ডেটাবেজে পাওয়া যায়নি। প্রথমে বিভাগটি নিশ্চিত করুন।`,
      };
    }

    const { data: deptClasses } = await serviceClient
      .from("classes")
      .select("id, name_bn, name_en")
      .eq("department_id", dept.id);

    const normalizedTarget = String(app.applying_class_name || "").trim().toLowerCase();
    const matchedClass = (deptClasses || []).find(
      (c) =>
        c.name_bn.trim().toLowerCase() === normalizedTarget ||
        c.name_en.trim().toLowerCase() === normalizedTarget ||
        normalizedTarget.includes(c.name_bn.trim().toLowerCase())
    );

    if (!matchedClass) {
      return {
        error: `নির্বাচিত শ্রেণি ('${app.applying_class_name}') '${app.department_slug}' বিভাগের অধীনে পাওয়া যায়নি। ভুল শিক্ষার্থী রেকর্ড তৈরি বন্ধ করা হয়েছে।`,
      };
    }

    const { data: guardian, error: gErr } = await serviceClient
      .from("guardians")
      .upsert(
        {
          father_name: app.father_name,
          mother_name: app.mother_name,
          guardian_phone: app.guardian_phone,
          guardian_nid: app.guardian_nid,
          present_address: app.present_address,
        },
        { onConflict: "guardian_nid" }
      )
      .select("id")
      .single();

    if (gErr || !guardian) {
      return { error: "অভিভাবকের রেকর্ড সংরক্ষণ ব্যর্থ হয়েছে।" };
    }

    const studentCode = `STU-${app.academic_year}-${Math.floor(
      1000 + Math.random() * 9000
    )}`;

    const { error: stuErr } = await serviceClient.from("students").upsert(
      {
        student_code: studentCode,
        birth_reg_no: app.birth_reg_no,
        name_bn: app.student_name_bn,
        name_en: app.student_name_en,
        date_of_birth: app.date_of_birth,
        gender: app.gender,
        department_id: dept.id,
        class_id: matchedClass.id,
        guardian_id: guardian.id,
        residence_type: app.residence_type,
        campus_code: app.campus_code,
        photo_path: app.student_photo_path,
        status: "active",
      },
      { onConflict: "birth_reg_no" }
    );

    if (stuErr) {
      return { error: "শিক্ষার্থী নিবন্ধন সম্পন্ন করা যায়নি।" };
    }
  }

  const { error } = await serviceClient
    .from("admission_applications")
    .update({
      status: payload.status,
      admin_remarks: payload.adminRemarks || null,
      reviewed_by: admin.userId,
      updated_at: new Date().toISOString(),
    })
    .eq("id", payload.id);

  if (error) return { error: `স্ট্যাটাস আপডেট ব্যর্থ হয়েছে: ${error.message}` };

  revalidateAllPublic();
  return { success: `আবেদন স্ট্যাটাস '${payload.status}' হিসেবে আপডেট হয়েছে।` };
}

export async function deleteAdmissionAction(id: string) {
  const admin = await getAuthenticatedAdmin();
  if (!admin || admin.roleSlug !== "super_admin") {
    return { error: "শুধুমাত্র Super Admin আবেদন মুছে ফেলতে পারবেন।" };
  }

  const serviceClient = createServiceRoleClient();
  const { data: app } = await serviceClient
    .from("admission_applications")
    .select("student_photo_path, birth_cert_path")
    .eq("id", id)
    .single();

  if (app) {
    await Promise.all([
      removeFileFromSupabaseStorage("admission-docs", app.student_photo_path),
      removeFileFromSupabaseStorage("admission-docs", app.birth_cert_path),
    ]);
  }

  const { error } = await serviceClient
    .from("admission_applications")
    .delete()
    .eq("id", id);

  if (error) return { error: `আবেদন মুছে ফেলা যায়নি: ${error.message}` };
  revalidateAllPublic();
  return { success: "আবেদন ও সংযুক্ত ডকুমেন্ট মুছে ফেলা হয়েছে।" };
}

// ============================================================================
// MODULE 2: STUDENT & GUARDIAN MANAGEMENT
// ============================================================================
export async function saveStudentAction(formData: FormData) {
  const admin = await getAuthenticatedAdmin();
  const id = String(formData.get("id") || "");
  if (!admin || !checkServerPermission(admin, "students", id ? "update" : "create")) {
    return { error: "শিক্ষার্থী তথ্য পরিবর্তনের অনুমতি নেই।" };
  }

  const departmentId = String(formData.get("department_id") || "").trim();
  const classId = String(formData.get("class_id") || "").trim();
  if (!departmentId || !classId) {
    return { error: "সঠিক বিভাগ ও শ্রেণি নির্বাচন করুন।" };
  }

  const serviceClient = createServiceRoleClient();
  const { data: guardian, error: gErr } = await serviceClient
    .from("guardians")
    .upsert(
      {
        father_name: String(formData.get("father_name") || "").trim(),
        mother_name: String(formData.get("mother_name") || "").trim(),
        guardian_phone: String(formData.get("guardian_phone") || "").trim(),
        guardian_nid: String(formData.get("guardian_nid") || "").trim(),
        present_address: String(formData.get("present_address") || "").trim(),
      },
      { onConflict: "guardian_nid" }
    )
    .select("id")
    .single();

  if (gErr || !guardian) {
    return { error: "অভিভাবকের তথ্য সংরক্ষণ ব্যর্থ হয়েছে (NID/ফোন যাচাই করুন)।" };
  }

  const payload = {
    student_code:
      String(formData.get("student_code") || "").trim() ||
      `STU-${Date.now().toString().slice(-6)}`,
    birth_reg_no: String(formData.get("birth_reg_no") || "").trim(),
    name_bn: String(formData.get("name_bn") || "").trim(),
    name_en: String(formData.get("name_en") || "").trim(),
    date_of_birth: String(formData.get("date_of_birth") || "2018-01-01"),
    gender: String(formData.get("gender") || "male"),
    department_id: departmentId,
    class_id: classId,
    guardian_id: guardian.id,
    residence_type: String(formData.get("residence_type") || "non_residential"),
    campus_code: String(formData.get("campus_code") || "campus-1"),
    status: String(formData.get("status") || "active"),
  };

  if (id) {
    const { error } = await serviceClient.from("students").update(payload).eq("id", id);
    if (error) return { error: `শিক্ষার্থীর তথ্য হালনাগাদ ব্যর্থ হয়েছে: ${error.message}` };
  } else {
    const { error } = await serviceClient.from("students").insert(payload);
    if (error) return { error: `নতুন শিক্ষার্থী যুক্ত করা যায়নি: ${error.message}` };
  }

  revalidateAllPublic();
  return { success: id ? "শিক্ষার্থীর তথ্য হালনাগাদ হয়েছে।" : "নতুন শিক্ষার্থী যুক্ত হয়েছে।" };
}

export async function deleteStudentAction(id: string) {
  const admin = await getAuthenticatedAdmin();
  if (!admin || admin.roleSlug !== "super_admin") {
    return { error: "শুধুমাত্র Super Admin শিক্ষার্থী রেকর্ড মুছতে পারবেন।" };
  }
  const serviceClient = createServiceRoleClient();
  const { error } = await serviceClient.from("students").delete().eq("id", id);
  if (error) return { error: `শিক্ষার্থী মুছে ফেলা যায়নি: ${error.message}` };
  revalidateAllPublic();
  return { success: "শিক্ষার্থী রেকর্ড মুছে ফেলা হয়েছে।" };
}

// ============================================================================
// MODULE 3: TEACHER & STAFF MANAGEMENT
// ============================================================================
export async function saveTeacherAction(formData: FormData) {
  const admin = await getAuthenticatedAdmin();
  const id = String(formData.get("id") || "");
  if (!admin || !checkServerPermission(admin, "teachers", id ? "update" : "create")) {
    return { error: "শিক্ষক/কর্মকর্তার তথ্য পরিচালনার অনুমতি নেই।" };
  }

  const serviceClient = createServiceRoleClient();
  const photoFile = formData.get("photo") as File | null;
  let photoMeta = null;

  if (photoFile && photoFile.size > 0) {
    try {
      photoMeta = await uploadFileToSupabaseStorage(photoFile, "public-media", "teachers");
    } catch (err) {
      return { error: err instanceof Error ? err.message : "ছবি আপলোড ব্যর্থ হয়েছে।" };
    }
  }

  const record: Record<string, unknown> = {
    category: String(formData.get("category") || "teacher"),
    name_bn: String(formData.get("name_bn") || "").trim(),
    name_en: String(formData.get("name_en") || "").trim() || null,
    name_ar: String(formData.get("name_ar") || "").trim() || null,
    designation_bn: String(formData.get("designation_bn") || "").trim(),
    designation_en: String(formData.get("designation_en") || "").trim() || null,
    qualification_bn: String(formData.get("qualification_bn") || "").trim(),
    qualification_en: String(formData.get("qualification_en") || "").trim() || null,
    display_order: Number(formData.get("display_order") || 0),
    is_active: formData.get("is_active") !== "false",
    updated_at: new Date().toISOString(),
  };

  if (photoMeta) {
    record.photo_url = photoMeta.publicUrl;
  }

  if (id) {
    const { data: existing } = await serviceClient
      .from("teachers_staff")
      .select("photo_url")
      .eq("id", id)
      .single();

    const { error } = await serviceClient.from("teachers_staff").update(record).eq("id", id);
    if (error) {
      if (photoMeta) await removeFileFromSupabaseStorage("public-media", photoMeta.storagePath);
      return { error: `তথ্য আপডেট ব্যর্থ হয়েছে: ${error.message}` };
    }

    if (photoMeta && existing?.photo_url) {
      await removeFileFromSupabaseStorage(
        "public-media",
        extractPublicStoragePath(existing.photo_url)
      );
    }
  } else {
    record.created_by = admin.userId;
    const { error } = await serviceClient.from("teachers_staff").insert(record);
    if (error) {
      if (photoMeta) await removeFileFromSupabaseStorage("public-media", photoMeta.storagePath);
      return { error: `নতুন শিক্ষক/কর্মকর্তা যুক্ত করা যায়নি: ${error.message}` };
    }
  }

  revalidateAllPublic();
  return { success: id ? "তথ্য হালনাগাদ হয়েছে।" : "শিক্ষক/কর্মকর্তা সফলভাবে যুক্ত হয়েছেন।" };
}

export async function toggleTeacherActiveAction(id: string, isActive: boolean) {
  const admin = await getAuthenticatedAdmin();
  if (!admin || !checkServerPermission(admin, "teachers", "update")) {
    return { error: "অনুমতি নেই।" };
  }
  const serviceClient = createServiceRoleClient();
  const { error } = await serviceClient
    .from("teachers_staff")
    .update({ is_active: isActive })
    .eq("id", id);
  if (error) return { error: `স্ট্যাটাস পরিবর্তন ব্যর্থ হয়েছে: ${error.message}` };
  revalidateAllPublic();
  return { success: isActive ? "প্রকাশিত (Active) করা হয়েছে।" : "অপ্রকাশিত (Hidden) করা হয়েছে।" };
}

export async function deleteTeacherAction(id: string) {
  const admin = await getAuthenticatedAdmin();
  if (!admin || admin.roleSlug !== "super_admin") {
    return { error: "শুধুমাত্র Super Admin মুছতে পারবেন।" };
  }
  const serviceClient = createServiceRoleClient();
  const { data: existing } = await serviceClient
    .from("teachers_staff")
    .select("photo_url")
    .eq("id", id)
    .single();

  const { error } = await serviceClient.from("teachers_staff").delete().eq("id", id);
  if (error) return { error: `রেকর্ড মুছে ফেলা যায়নি: ${error.message}` };
  if (existing?.photo_url) {
    await removeFileFromSupabaseStorage(
      "public-media",
      extractPublicStoragePath(existing.photo_url)
    );
  }
  revalidateAllPublic();
  return { success: "রেকর্ড মুছে ফেলা হয়েছে।" };
}

// ============================================================================
// MODULE 4: NOTICE MANAGEMENT
// ============================================================================
export async function saveNoticeAction(formData: FormData) {
  const admin = await getAuthenticatedAdmin();
  const id = String(formData.get("id") || "");
  if (!admin || !checkServerPermission(admin, "notices", id ? "update" : "create")) {
    return { error: "নোটিশ প্রকাশের অনুমতি নেই।" };
  }

  const file = formData.get("attachment") as File | null;
  let fileMeta = null;
  if (file && file.size > 0) {
    try {
      fileMeta = await uploadFileToSupabaseStorage(file, "public-media", "notices");
    } catch (err) {
      return { error: err instanceof Error ? err.message : "ফাইল আপলোড ব্যর্থ হয়েছে।" };
    }
  }

  const serviceClient = createServiceRoleClient();
  const record: Record<string, unknown> = {
    title_bn: String(formData.get("title_bn") || "").trim(),
    title_en: String(formData.get("title_en") || "").trim() || null,
    title_ar: String(formData.get("title_ar") || "").trim() || null,
    content_bn: String(formData.get("content_bn") || "").trim(),
    content_en: String(formData.get("content_en") || "").trim() || null,
    content_ar: String(formData.get("content_ar") || "").trim() || null,
    category: String(formData.get("category") || "সাধারণ বিজ্ঞপ্তি"),
    is_pinned: formData.get("is_pinned") === "on",
    is_published: formData.get("is_published") !== "false",
    published_at: String(formData.get("published_at") || new Date().toISOString().slice(0, 10)),
  };

  if (fileMeta) {
    record.attachment_url = fileMeta.publicUrl;
  }

  if (id) {
    const { error } = await serviceClient.from("notices").update(record).eq("id", id);
    if (error) {
      if (fileMeta) await removeFileFromSupabaseStorage("public-media", fileMeta.storagePath);
      return { error: `নোটিশ আপডেট ব্যর্থ হয়েছে: ${error.message}` };
    }
  } else {
    record.created_by = admin.userId;
    const { error } = await serviceClient.from("notices").insert(record);
    if (error) {
      if (fileMeta) await removeFileFromSupabaseStorage("public-media", fileMeta.storagePath);
      return { error: `নোটিশ প্রকাশ ব্যর্থ হয়েছে: ${error.message}` };
    }
  }

  revalidateAllPublic();
  return { success: "নোটিশ সফলভাবে সংরক্ষিত হয়েছে।" };
}

export async function toggleNoticePublishAction(id: string, isPublished: boolean) {
  const admin = await getAuthenticatedAdmin();
  if (!admin || !checkServerPermission(admin, "notices", "update")) {
    return { error: "অনুমতি নেই।" };
  }
  const serviceClient = createServiceRoleClient();
  const { error } = await serviceClient
    .from("notices")
    .update({ is_published: isPublished })
    .eq("id", id);
  if (error) return { error: `স্ট্যাটাস পরিবর্তন ব্যর্থ হয়েছে: ${error.message}` };
  revalidateAllPublic();
  return { success: isPublished ? "নোটিশ প্রকাশিত হয়েছে।" : "নোটিশ অপ্রকাশিত করা হয়েছে।" };
}

export async function deleteNoticeAction(id: string) {
  const admin = await getAuthenticatedAdmin();
  if (!admin || admin.roleSlug !== "super_admin") {
    return { error: "শুধুমাত্র Super Admin নোটিশ মুছতে পারবেন।" };
  }
  const serviceClient = createServiceRoleClient();
  const { data: existing } = await serviceClient
    .from("notices")
    .select("attachment_url")
    .eq("id", id)
    .single();

  const { error } = await serviceClient.from("notices").delete().eq("id", id);
  if (error) return { error: `নোটিশ মুছে ফেলা যায়নি: ${error.message}` };
  if (existing?.attachment_url) {
    await removeFileFromSupabaseStorage(
      "public-media",
      extractPublicStoragePath(existing.attachment_url)
    );
  }
  revalidateAllPublic();
  return { success: "নোটিশ মুছে ফেলা হয়েছে।" };
}

// ============================================================================
// MODULE 5: RESULTS MANAGEMENT
// ============================================================================
export async function saveExamResultAction(formData: FormData) {
  const admin = await getAuthenticatedAdmin();
  if (!admin || !checkServerPermission(admin, "results", "create")) {
    return { error: "ফলাফল প্রকাশের অনুমতি নেই।" };
  }

  const file = formData.get("result_sheet") as File | null;
  let fileMeta = null;
  if (file && file.size > 0) {
    try {
      fileMeta = await uploadFileToSupabaseStorage(file, "public-media", "results");
    } catch (err) {
      return { error: err instanceof Error ? err.message : "ফাইল আপলোড ব্যর্থ হয়েছে।" };
    }
  }

  const serviceClient = createServiceRoleClient();
  const { error } = await serviceClient.from("exams").insert({
    academic_year: String(formData.get("academic_year") || "2026"),
    class_label: String(formData.get("class_label") || "").trim(),
    term_name_bn: String(formData.get("term_name_bn") || "").trim(),
    term_name_en: String(formData.get("term_name_en") || "").trim() || null,
    exam_date: String(formData.get("exam_date") || new Date().toISOString().slice(0, 10)),
    result_sheet_url: fileMeta?.publicUrl || null,
    is_published: true,
    created_by: admin.userId,
  });

  if (error) {
    if (fileMeta) await removeFileFromSupabaseStorage("public-media", fileMeta.storagePath);
    return { error: `ফলাফল সংরক্ষণ ব্যর্থ হয়েছে: ${error.message}` };
  }
  revalidateAllPublic();
  return { success: "পরীক্ষার ফলাফল সফলভাবে প্রকাশিত হয়েছে।" };
}

export async function toggleExamPublishAction(id: string, isPublished: boolean) {
  const admin = await getAuthenticatedAdmin();
  if (!admin || !checkServerPermission(admin, "results", "update")) {
    return { error: "অনুমতি নেই।" };
  }
  const serviceClient = createServiceRoleClient();
  const { error } = await serviceClient
    .from("exams")
    .update({ is_published: isPublished })
    .eq("id", id);
  if (error) return { error: `স্ট্যাটাস পরিবর্তন ব্যর্থ হয়েছে: ${error.message}` };
  revalidateAllPublic();
  return { success: isPublished ? "ফলাফল প্রকাশিত হয়েছে।" : "ফলাফল অপ্রকাশিত করা হয়েছে।" };
}

export async function deleteExamAction(id: string) {
  const admin = await getAuthenticatedAdmin();
  if (!admin || admin.roleSlug !== "super_admin") {
    return { error: "শুধুমাত্র Super Admin ফলাফল মুছতে পারবেন।" };
  }
  const serviceClient = createServiceRoleClient();
  const { data: existing } = await serviceClient
    .from("exams")
    .select("result_sheet_url")
    .eq("id", id)
    .single();

  const { error } = await serviceClient.from("exams").delete().eq("id", id);
  if (error) return { error: `ফলাফল মুছে ফেলা যায়নি: ${error.message}` };
  if (existing?.result_sheet_url) {
    await removeFileFromSupabaseStorage(
      "public-media",
      extractPublicStoragePath(existing.result_sheet_url)
    );
  }
  revalidateAllPublic();
  return { success: "ফলাফল মুছে ফেলা হয়েছে।" };
}

// ============================================================================
// MODULE 6: ROUTINE MANAGEMENT
// ============================================================================
export async function saveRoutineAction(formData: FormData) {
  const admin = await getAuthenticatedAdmin();
  if (!admin || !checkServerPermission(admin, "routines", "create")) {
    return { error: "রুটিন প্রকাশের অনুমতি নেই।" };
  }

  const file = formData.get("routine_file") as File | null;
  if (!file || file.size === 0) {
    return { error: "ক্লাস রুটিনের PDF বা ছবি ফাইল নির্বাচন করুন।" };
  }

  let fileMeta;
  try {
    fileMeta = await uploadFileToSupabaseStorage(file, "public-media", "routines");
  } catch (err) {
    return { error: err instanceof Error ? err.message : "ফাইল আপলোড ব্যর্থ হয়েছে।" };
  }

  const serviceClient = createServiceRoleClient();
  const { error } = await serviceClient.from("routines").insert({
    academic_year: String(formData.get("academic_year") || "2026"),
    class_label: String(formData.get("class_label") || "").trim(),
    title_bn: String(formData.get("title_bn") || "").trim(),
    title_en: String(formData.get("title_en") || "").trim() || null,
    routine_file_url: fileMeta.publicUrl,
    is_active: true,
    created_by: admin.userId,
  });

  if (error) {
    await removeFileFromSupabaseStorage("public-media", fileMeta.storagePath);
    return { error: `রুটিন সংরক্ষণ ব্যর্থ হয়েছে: ${error.message}` };
  }
  revalidateAllPublic();
  return { success: "ক্লাস রুটিন সফলভাবে প্রকাশিত হয়েছে।" };
}

export async function toggleRoutineActiveAction(id: string, isActive: boolean) {
  const admin = await getAuthenticatedAdmin();
  if (!admin || !checkServerPermission(admin, "routines", "update")) {
    return { error: "অনুমতি নেই।" };
  }
  const serviceClient = createServiceRoleClient();
  const { error } = await serviceClient
    .from("routines")
    .update({ is_active: isActive })
    .eq("id", id);
  if (error) return { error: `স্ট্যাটাস পরিবর্তন ব্যর্থ হয়েছে: ${error.message}` };
  revalidateAllPublic();
  return { success: isActive ? "রুটিন সক্রিয় করা হয়েছে।" : "রুটিন স্থগিত করা হয়েছে।" };
}

export async function deleteRoutineAction(id: string) {
  const admin = await getAuthenticatedAdmin();
  if (!admin || admin.roleSlug !== "super_admin") {
    return { error: "শুধুমাত্র Super Admin রুটিন মুছতে পারবেন।" };
  }
  const serviceClient = createServiceRoleClient();
  const { data: existing } = await serviceClient
    .from("routines")
    .select("routine_file_url")
    .eq("id", id)
    .single();

  const { error } = await serviceClient.from("routines").delete().eq("id", id);
  if (error) return { error: `রুটিন মুছে ফেলা যায়নি: ${error.message}` };
  if (existing?.routine_file_url) {
    await removeFileFromSupabaseStorage(
      "public-media",
      extractPublicStoragePath(existing.routine_file_url)
    );
  }
  revalidateAllPublic();
  return { success: "রুটিন মুছে ফেলা হয়েছে।" };
}

// ============================================================================
// MODULE 7: ATTENDANCE MANAGEMENT
// ============================================================================
export async function saveAttendanceAction(formData: FormData) {
  const admin = await getAuthenticatedAdmin();
  if (!admin || !checkServerPermission(admin, "attendance", "create")) {
    return { error: "হাজিরা রিপোর্ট প্রকাশের অনুমতি নেই।" };
  }

  const file = formData.get("sheet_file") as File | null;
  let fileMeta = null;
  if (file && file.size > 0) {
    try {
      fileMeta = await uploadFileToSupabaseStorage(file, "public-media", "attendance");
    } catch (err) {
      return { error: err instanceof Error ? err.message : "ফাইল আপলোড ব্যর্থ হয়েছে।" };
    }
  }

  const total = Number(formData.get("total_students") || 0);
  const present = Number(formData.get("present_students") || 0);
  if (present > total) {
    if (fileMeta) await removeFileFromSupabaseStorage("public-media", fileMeta.storagePath);
    return { error: "উপস্থিত শিক্ষার্থীর সংখ্যা মোট শিক্ষার্থীর চেয়ে বেশি হতে পারে না।" };
  }
  const absent = total - present;

  const serviceClient = createServiceRoleClient();
  const { error } = await serviceClient.from("attendance").insert({
    attendance_date: String(
      formData.get("attendance_date") || new Date().toISOString().slice(0, 10)
    ),
    class_label: String(formData.get("class_label") || "").trim(),
    total_students: total,
    present_students: present,
    absent_students: absent,
    sheet_file_url: fileMeta?.publicUrl || null,
    recorded_by: admin.userId,
  });

  if (error) {
    if (fileMeta) await removeFileFromSupabaseStorage("public-media", fileMeta.storagePath);
    return { error: `হাজিরা সংরক্ষণ ব্যর্থ হয়েছে: ${error.message}` };
  }
  revalidateAllPublic();
  return { success: "হাজিরা রিপোর্ট প্রকাশিত হয়েছে।" };
}

export async function deleteAttendanceAction(id: string) {
  const admin = await getAuthenticatedAdmin();
  if (!admin || admin.roleSlug !== "super_admin") {
    return { error: "শুধুমাত্র Super Admin হাজিরা রেকর্ড মুছতে পারবেন।" };
  }
  const serviceClient = createServiceRoleClient();
  const { data: existing } = await serviceClient
    .from("attendance")
    .select("sheet_file_url")
    .eq("id", id)
    .single();

  const { error } = await serviceClient.from("attendance").delete().eq("id", id);
  if (error) return { error: `হাজিরা রেকর্ড মুছে ফেলা যায়নি: ${error.message}` };
  if (existing?.sheet_file_url) {
    await removeFileFromSupabaseStorage(
      "public-media",
      extractPublicStoragePath(existing.sheet_file_url)
    );
  }
  revalidateAllPublic();
  return { success: "হাজিরা রেকর্ড মুছে ফেলা হয়েছে।" };
}

// ============================================================================
// MODULE 8: GALLERY MANAGEMENT (PHOTOS-ONLY)
// ============================================================================
export async function saveGalleryPhotoAction(formData: FormData) {
  const admin = await getAuthenticatedAdmin();
  if (!admin || !checkServerPermission(admin, "gallery", "create")) {
    return { error: "ফটো গ্যালারিতে ছবি যুক্ত করার অনুমতি নেই।" };
  }

  const file = formData.get("photo") as File | null;
  if (!file || file.size === 0) {
    return { error: "একটি ছবি নির্বাচন করুন।" };
  }

  let fileMeta;
  try {
    fileMeta = await uploadFileToSupabaseStorage(file, "public-media", "gallery");
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "ছবি স্টোরেজে আপলোড করা যায়নি।";
    return { error: message };
  }

  if (!fileMeta.publicUrl) {
    await removeFileFromSupabaseStorage("public-media", fileMeta.storagePath);
    return { error: "ছবির পাবলিক লিংক তৈরি করা যায়নি।" };
  }

  const rawTitleBn = String(formData.get("title_bn") || "").trim();
  const fallbackTitle =
    file.name.replace(/\.[^/.]+$/, "").replace(/[-_]+/g, " ").trim() ||
    "মাদরাসা গ্যালারি";

  const serviceClient = createServiceRoleClient();
  const { error } = await serviceClient.from("gallery").insert({
    media_type: "photo",
    category: String(formData.get("category") || "campus").trim() || "campus",
    title_bn: rawTitleBn || fallbackTitle,
    title_en: String(formData.get("title_en") || "").trim() || null,
    title_ar: String(formData.get("title_ar") || "").trim() || null,
    media_url: fileMeta.publicUrl,
    display_order: Number(formData.get("display_order") || 0) || 0,
    is_published: true,
    created_by: admin.userId,
  });

  if (error) {
    await removeFileFromSupabaseStorage("public-media", fileMeta.storagePath);
    return { error: `ছবি সংরক্ষণ ব্যর্থ হয়েছে: ${error.message}` };
  }

  revalidateAllPublic();
  return { success: "ফটো গ্যালারিতে ছবি যুক্ত হয়েছে।" };
}

export async function toggleGalleryPublishAction(id: string, isPublished: boolean) {
  const admin = await getAuthenticatedAdmin();
  if (!admin || !checkServerPermission(admin, "gallery", "update")) {
    return { error: "অনুমতি নেই।" };
  }
  const serviceClient = createServiceRoleClient();
  const { error } = await serviceClient
    .from("gallery")
    .update({ is_published: isPublished })
    .eq("id", id);
  if (error) return { error: `স্ট্যাটাস পরিবর্তন ব্যর্থ হয়েছে: ${error.message}` };
  revalidateAllPublic();
  return { success: isPublished ? "ছবি প্রকাশিত হয়েছে।" : "ছবি অপ্রকাশিত করা হয়েছে।" };
}

export async function deleteGalleryPhotoAction(id: string) {
  const admin = await getAuthenticatedAdmin();
  if (!admin || admin.roleSlug !== "super_admin") {
    return { error: "শুধুমাত্র Super Admin ছবি মুছতে পারবেন।" };
  }
  const serviceClient = createServiceRoleClient();
  const { data: existing } = await serviceClient
    .from("gallery")
    .select("media_url")
    .eq("id", id)
    .single();

  const { error } = await serviceClient.from("gallery").delete().eq("id", id);
  if (error) return { error: `ছবি মুছে ফেলা যায়নি: ${error.message}` };
  if (existing?.media_url) {
    await removeFileFromSupabaseStorage(
      "public-media",
      extractPublicStoragePath(existing.media_url)
    );
  }
  revalidateAllPublic();
  return { success: "ছবি মুছে ফেলা হয়েছে।" };
}

// ============================================================================
// MODULE 9: WEBSITE SETTINGS (Super Admin Only — With Old File Cleanup)
// ============================================================================
export async function updateWebsiteSettingsAction(formData: FormData) {
  const admin = await getAuthenticatedAdmin();
  if (!admin || admin.roleSlug !== "super_admin") {
    return { error: "শুধুমাত্র Super Admin ওয়েবসাইট সেটিংস পরিবর্তন করতে পারবেন।" };
  }

  const serviceClient = createServiceRoleClient();
  const { data: current } = await serviceClient
    .from("site_settings")
    .select("*")
    .eq("id", 1)
    .single();

  const updates: Record<string, unknown> = {
    hero_mode: String(formData.get("hero_mode") || current?.hero_mode || "slider"),
    admission_open: formData.get("admission_open") === "on",
    updated_by: admin.userId,
    updated_at: new Date().toISOString(),
  };

  const uploadedPaths: string[] = [];
  const oldPathsToDelete: string[] = [];

  try {
    const logoFile = formData.get("logo_file") as File | null;
    if (logoFile && logoFile.size > 0) {
      const meta = await uploadFileToSupabaseStorage(logoFile, "public-media", "branding");
      updates.logo_url = meta.publicUrl;
      uploadedPaths.push(meta.storagePath);
      const oldPath = extractPublicStoragePath(current?.logo_url);
      if (oldPath) oldPathsToDelete.push(oldPath);
    }

    const chairmanFile = formData.get("chairman_file") as File | null;
    if (chairmanFile && chairmanFile.size > 0) {
      const meta = await uploadFileToSupabaseStorage(chairmanFile, "public-media", "leadership");
      updates.chairman_photo_url = meta.publicUrl;
      uploadedPaths.push(meta.storagePath);
      const oldPath = extractPublicStoragePath(current?.chairman_photo_url);
      if (oldPath) oldPathsToDelete.push(oldPath);
    }

    const principalFile = formData.get("principal_file") as File | null;
    if (principalFile && principalFile.size > 0) {
      const meta = await uploadFileToSupabaseStorage(principalFile, "public-media", "leadership");
      updates.principal_photo_url = meta.publicUrl;
      uploadedPaths.push(meta.storagePath);
      const oldPath = extractPublicStoragePath(current?.principal_photo_url);
      if (oldPath) oldPathsToDelete.push(oldPath);
    }

    const heroVideoFile = formData.get("hero_video_file") as File | null;
    if (heroVideoFile && heroVideoFile.size > 0) {
      const meta = await uploadFileToSupabaseStorage(heroVideoFile, "public-media", "hero-video");
      updates.hero_video_url = meta.publicUrl;
      updates.hero_mode = "video";
      uploadedPaths.push(meta.storagePath);
      const oldPath = extractPublicStoragePath(current?.hero_video_url);
      if (oldPath) oldPathsToDelete.push(oldPath);
    }

    const heroSlideFile = formData.get("hero_slide_file") as File | null;
    if (heroSlideFile && heroSlideFile.size > 0) {
      const meta = await uploadFileToSupabaseStorage(heroSlideFile, "public-media", "hero-slides");
      const existingSlides = Array.isArray(current?.hero_slides) ? current.hero_slides : [];
      updates.hero_slides = [...existingSlides, meta.publicUrl];
      updates.hero_mode = "slider";
      uploadedPaths.push(meta.storagePath);
    }
  } catch (err) {
    await Promise.all(
      uploadedPaths.map((p) => removeFileFromSupabaseStorage("public-media", p))
    );
    return { error: err instanceof Error ? err.message : "মিডিয়া আপলোড ব্যর্থ হয়েছে।" };
  }

  const { error } = await serviceClient.from("site_settings").update(updates).eq("id", 1);
  if (error) {
    await Promise.all(
      uploadedPaths.map((p) => removeFileFromSupabaseStorage("public-media", p))
    );
    return { error: `ওয়েবসাইট সেটিংস আপডেট ব্যর্থ হয়েছে: ${error.message}` };
  }

  await Promise.all(
    oldPathsToDelete.map((p) => removeFileFromSupabaseStorage("public-media", p))
  );

  revalidateAllPublic();
  return { success: "ওয়েবসাইট ব্র্যান্ডিং ও মিডিয়া সেটিংস হালনাগাদ হয়েছে!" };
}

export async function removeHeroSlideAction(slideUrl: string) {
  const admin = await getAuthenticatedAdmin();
  if (!admin || admin.roleSlug !== "super_admin") {
    return { error: "শুধুমাত্র Super Admin স্লাইড মুছতে পারবেন।" };
  }

  const serviceClient = createServiceRoleClient();
  const { data: current } = await serviceClient
    .from("site_settings")
    .select("hero_slides")
    .eq("id", 1)
    .single();

  const existing = Array.isArray(current?.hero_slides) ? current.hero_slides : [];
  const filtered = existing.filter((u: string) => u !== slideUrl);

  const { error } = await serviceClient
    .from("site_settings")
    .update({ hero_slides: filtered, updated_at: new Date().toISOString() })
    .eq("id", 1);

  if (error) return { error: `হিরো স্লাইড সরানো যায়নি: ${error.message}` };

  const oldPath = extractPublicStoragePath(slideUrl);
  if (oldPath) {
    await removeFileFromSupabaseStorage("public-media", oldPath);
  }

  revalidateAllPublic();
  return { success: "হিরো স্লাইড সরানো হয়েছে।" };
}

// ============================================================================
// MODULE 10: CONTACT MESSAGES INBOX (Read, Mark as Read, Delete)
// ============================================================================
export async function markContactMessageReadAction(id: string, isRead: boolean) {
  const admin = await getAuthenticatedAdmin();
  if (!admin || !checkServerPermission(admin, "messages", "update")) {
    return { error: "বার্তা হালনাগাদ করার অনুমতি নেই।" };
  }

  const serviceClient = createServiceRoleClient();
  const { error } = await serviceClient
    .from("contact_messages")
    .update({ is_read: isRead })
    .eq("id", id);

  if (error) return { error: `স্ট্যাটাস পরিবর্তন ব্যর্থ হয়েছে: ${error.message}` };
  revalidateAllPublic();
  return { success: isRead ? "পঠিত (Read) হিসেবে চিহ্নিত হয়েছে।" : "অপঠিত হিসেবে চিহ্নিত হয়েছে।" };
}

export async function deleteContactMessageAction(id: string) {
  const admin = await getAuthenticatedAdmin();
  if (!admin || (!checkServerPermission(admin, "messages", "delete") && admin.roleSlug !== "super_admin")) {
    return { error: "বার্তা মুছে ফেলার অনুমতি নেই।" };
  }

  const serviceClient = createServiceRoleClient();
  const { error } = await serviceClient
    .from("contact_messages")
    .delete()
    .eq("id", id);

  if (error) return { error: `বার্তা মুছে ফেলা যায়নি: ${error.message}` };
  revalidateAllPublic();
  return { success: "বার্তা মুছে ফেলা হয়েছে।" };
}
