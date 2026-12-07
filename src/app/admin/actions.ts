"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import {
  createServerSupabaseClient,
  createServiceRoleClient,
  getAuthenticatedAdmin,
} from "@/lib/supabase/server";

const loginSchema = z.object({
  email: z.string().email("সঠিক ইমেইল ঠিকানা দিন"),
  password: z.string().min(6, "পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে"),
});

const createUserSchema = z.object({
  fullName: z.string().trim().min(2, "পূর্ণ নাম আবশ্যক").max(100),
  email: z.string().trim().email("সঠিক ইমেইল ঠিকানা দিন"),
  phone: z.string().trim().max(20).optional().default(""),
  password: z.string().min(8, "নতুন ইউজারের পাসওয়ার্ড কমপক্ষে ৮ অক্ষরের হতে হবে"),
  roleSlug: z.enum(["super_admin", "office_staff"]),
});

const updateProfileSchema = z.object({
  fullName: z.string().trim().min(2, "নাম আবশ্যক").max(100),
  phone: z.string().trim().max(20).optional().default(""),
});

export async function loginAdminAction(formData: FormData) {
  try {
    const parsed = loginSchema.safeParse({
      email: String(formData.get("email") ?? "").trim().toLowerCase(),
      password: formData.get("password"),
    });

    if (!parsed.success) {
      return { error: parsed.error.issues[0]?.message || "তথ্য সঠিক নয়।" };
    }

    const supabase = createServerSupabaseClient();
    const { data, error } = await supabase.auth.signInWithPassword({
      email: parsed.data.email,
      password: parsed.data.password,
    });

    if (error || !data.user) {
      console.error("[ADMIN_LOGIN] Supabase Auth rejected sign-in:", {
        message: error?.message,
        code: error?.code,
        status: error?.status,
      });
      return { error: "ইমেইল অথবা পাসওয়ার্ড সঠিক নয়।" };
    }

    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("id, is_active, roles(slug)")
      .eq("id", data.user.id)
      .maybeSingle();

    if (profileError) {
      console.error("[ADMIN_LOGIN] Profile query failed:", {
        message: profileError.message,
        code: profileError.code,
        details: profileError.details,
        hint: profileError.hint,
      });
      await supabase.auth.signOut();
      return { error: "অ্যাডমিন প্রোফাইল যাচাই করা যায়নি। সার্ভার লগ পরীক্ষা করতে হবে।" };
    }

    if (!profile) {
      console.error("[ADMIN_LOGIN] No profile row for Auth user:", data.user.id);
      await supabase.auth.signOut();
      return { error: "এই Auth অ্যাকাউন্টের সঙ্গে কোনো অ্যাডমিন প্রোফাইল যুক্ত নেই।" };
    }

    if (!profile.is_active) {
      await supabase.auth.signOut();
      return { error: "আপনার অ্যাডমিন অ্যাকাউন্টটি নিষ্ক্রিয়। Super Admin-এর সঙ্গে যোগাযোগ করুন।" };
    }

    const role = Array.isArray(profile.roles) ? profile.roles[0] : profile.roles;
    if (!role?.slug) {
      console.error("[ADMIN_LOGIN] Profile has no valid role:", data.user.id);
      await supabase.auth.signOut();
      return { error: "আপনার অ্যাকাউন্টে বৈধ Admin Role যুক্ত নেই।" };
    }

    console.info("[ADMIN_LOGIN] Login accepted:", {
      userId: data.user.id,
      role: role.slug,
    });
    revalidatePath("/admin");
    return { success: true };
  } catch (error) {
    console.error("[ADMIN_LOGIN] Unexpected exception:", error);
    return {
      error: "সার্ভারে অপ্রত্যাশিত সমস্যা হয়েছে। Vercel Runtime Logs-এ [ADMIN_LOGIN] দেখুন।",
    };
  }
}

export async function logoutAdminAction() {
  const supabase = createServerSupabaseClient();
  await supabase.auth.signOut();
  redirect("/admin/login");
}

export async function updateOwnProfileAction(formData: FormData) {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    return { error: "অননুমোদিত অ্যাক্সেস (Unauthorized)।" };
  }

  const parsed = updateProfileSchema.safeParse({
    fullName: formData.get("fullName"),
    phone: formData.get("phone"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message || "তথ্য সঠিক নয়।" };
  }

  const supabase = createServerSupabaseClient();
  const { error } = await supabase
    .from("profiles")
    .update({
      full_name: parsed.data.fullName,
      phone: parsed.data.phone || null,
      updated_at: new Date().toISOString(),
    })
    .eq("id", admin.userId);

  if (error) {
    return { error: "প্রোফাইল আপডেট ব্যর্থ হয়েছে।" };
  }

  revalidatePath("/admin");
  return { success: "আপনার প্রোফাইল সফলভাবে হালনাগাদ হয়েছে।" };
}

export async function createStaffUserAction(formData: FormData) {
  const currentAdmin = await getAuthenticatedAdmin();
  if (!currentAdmin || currentAdmin.roleSlug !== "super_admin") {
    return { error: "শুধুমাত্র Super Admin নতুন ইউজার তৈরি করতে পারবেন।" };
  }

  const parsed = createUserSchema.safeParse({
    fullName: formData.get("fullName"),
    email: String(formData.get("email") ?? "").trim().toLowerCase(),
    phone: formData.get("phone"),
    password: formData.get("password"),
    roleSlug: formData.get("roleSlug"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message || "ইনপুট সঠিক নয়।" };
  }

  try {
    const adminSupabase = createServiceRoleClient();

    const { data: roleRow, error: roleErr } = await adminSupabase
      .from("roles")
      .select("id")
      .eq("slug", parsed.data.roleSlug)
      .single();

    if (roleErr || !roleRow) {
      return { error: "নির্বাচিত রোলটি ডেটাবেজে পাওয়া যায়নি।" };
    }

    const { data: createdAuth, error: authErr } =
      await adminSupabase.auth.admin.createUser({
        email: parsed.data.email,
        password: parsed.data.password,
        email_confirm: true,
      });

    if (authErr || !createdAuth.user) {
      return { error: authErr?.message || "Auth অ্যাকাউন্ট তৈরি ব্যর্থ হয়েছে।" };
    }

    const { error: profErr } = await adminSupabase.from("profiles").insert({
      id: createdAuth.user.id,
      institution_id: "00000000-0000-0000-0000-000000000001",
      role_id: roleRow.id,
      full_name: parsed.data.fullName,
      email: parsed.data.email,
      phone: parsed.data.phone || null,
      is_active: true,
    });

    if (profErr) {
      await adminSupabase.auth.admin.deleteUser(createdAuth.user.id);
      return { error: "প্রোফাইল সংরক্ষণ ব্যর্থ হয়েছে।" };
    }

    revalidatePath("/admin");
    return { success: "নতুন অ্যাডমিন/স্টাফ অ্যাকাউন্ট সফলভাবে তৈরি হয়েছে!" };
  } catch (e) {
    return {
      error: e instanceof Error ? e.message : "সার্ভার কনফিগারেশন ত্রুটি।",
    };
  }
}

export async function updateUserRoleOrStatusAction(payload: {
  targetUserId: string;
  roleId?: string;
  isActive?: boolean;
}) {
  const currentAdmin = await getAuthenticatedAdmin();
  if (!currentAdmin || currentAdmin.roleSlug !== "super_admin") {
    return { error: "শুধুমাত্র Super Admin ইউজার রোল বা স্ট্যাটাস পরিবর্তন করতে পারবেন।" };
  }

  if (!payload.targetUserId || payload.targetUserId === currentAdmin.userId) {
    return {
      error: "নিরাপত্তার স্বার্থে আপনি নিজের রোল বা সক্রিয় অবস্থা পরিবর্তন করতে পারবেন না।",
    };
  }

  const db = createServiceRoleClient();

  if (payload.roleId) {
    const { data: validRole } = await db
      .from("roles")
      .select("id, slug")
      .eq("id", payload.roleId)
      .in("slug", ["super_admin", "office_staff"])
      .single();

    if (!validRole) {
      return { error: "অবৈধ রোল নির্বাচন করা হয়েছে।" };
    }
  }

  const updates: Record<string, unknown> = { updated_at: new Date().toISOString() };
  if (payload.roleId) updates.role_id = payload.roleId;
  if (typeof payload.isActive === "boolean") updates.is_active = payload.isActive;

  const { error } = await db
    .from("profiles")
    .update(updates)
    .eq("id", payload.targetUserId);

  if (error) {
    console.error("[UPDATE_USER_ROLE_STATUS]", error);
    return { error: "ইউজার তথ্য আপডেট করা যায়নি।" };
  }

  revalidatePath("/admin");
  return { success: "ইউজারের রোল/অবস্থা সফলভাবে আপডেট হয়েছে।" };
}

export async function toggleRolePermissionAction(payload: {
  roleId: string;
  resource: string;
  action: "create" | "read" | "update" | "delete" | "approve";
  enabled: boolean;
}) {
  const currentAdmin = await getAuthenticatedAdmin();
  if (!currentAdmin || currentAdmin.roleSlug !== "super_admin") {
    return { error: "শুধুমাত্র Super Admin পারমিশন পরিবর্তন করতে পারবেন।" };
  }

  const db = createServiceRoleClient();

  // Ensure target role is office_staff (Super Admin permissions cannot be altered via matrix)
  const { data: targetRole } = await db
    .from("roles")
    .select("id, slug")
    .eq("id", payload.roleId)
    .single();

  if (!targetRole || targetRole.slug !== "office_staff") {
    return { error: "শুধুমাত্র Office Staff রোলের পারমিশন ম্যাট্রিক্স পরিবর্তনযোগ্য।" };
  }

  if (payload.enabled) {
    const { error } = await db.from("role_permissions").upsert(
      {
        role_id: payload.roleId,
        resource: payload.resource,
        action: payload.action,
      },
      { onConflict: "role_id,resource,action" }
    );
    if (error) {
      console.error("[TOGGLE_PERMISSION_ADD]", error);
      return { error: "পারমিশন যুক্ত করা যায়নি।" };
    }
  } else {
    const { error } = await db
      .from("role_permissions")
      .delete()
      .eq("role_id", payload.roleId)
      .eq("resource", payload.resource)
      .eq("action", payload.action);
    if (error) {
      console.error("[TOGGLE_PERMISSION_REMOVE]", error);
      return { error: "পারমিশন বাতিল করা যায়নি।" };
    }
  }

  revalidatePath("/admin");
  return { success: "পারমিশন ম্যাট্রিক্স সফলভাবে হালনাগাদ হয়েছে।" };
}
