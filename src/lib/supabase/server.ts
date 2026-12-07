import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { createClient as createSupabaseAdminClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";

export function createServerSupabaseClient() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseAnonKey) {
    throw new Error("Supabase URL or Anon Key is missing in environment variables.");
  }

  const cookieStore = cookies();

  return createServerClient(supabaseUrl, supabaseAnonKey, {
    cookies: {
      get(name: string) {
        return cookieStore.get(name)?.value;
      },
      set(name: string, value: string, options: CookieOptions) {
        try {
          cookieStore.set({ name, value, ...options });
        } catch {
          // Safe ignore in Server Component
        }
      },
      remove(name: string, options: CookieOptions) {
        try {
          cookieStore.set({ name, value: "", ...options });
        } catch {
          // Safe ignore in Server Component
        }
      },
    },
  });
}

/**
 * Service Role Admin Client — Strictly for Server Actions / API Routes
 * Never import this file in any "use client" component.
 */
export function createServiceRoleClient() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !serviceRoleKey) {
    throw new Error("SUPABASE_SERVICE_ROLE_KEY is missing on server.");
  }

  return createSupabaseAdminClient(supabaseUrl, serviceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}

export interface AuthenticatedAdminContext {
  userId: string;
  email: string;
  fullName: string;
  phone: string | null;
  isActive: boolean;
  roleSlug: "super_admin" | "office_staff" | "teacher";
  roleNameBn: string;
  roleNameEn: string;
  permissions: Array<{ resource: string; action: string }>;
}

/**
 * Server-Side Session & RBAC Resolver
 * Verifies JWT with Supabase Auth server (getUser) and loads active profile + permissions from DB.
 */
export async function getAuthenticatedAdmin(): Promise<AuthenticatedAdminContext | null> {
  try {
    const supabase = createServerSupabaseClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) return null;

    const db = createServiceRoleClient();

    const { data: profile, error: profileError } = await db
      .from("profiles")
      .select(
        `
        id,
        full_name,
        email,
        phone,
        is_active,
        roles (
          id,
          slug,
          name_bn,
          name_en
        )
      `
      )
      .eq("id", user.id)
      .eq("is_active", true)
      .single();

    if (profileError || !profile || !profile.roles) return null;

    const roleObj = Array.isArray(profile.roles) ? profile.roles[0] : profile.roles;
    if (!roleObj?.id) return null;

    const { data: permRows, error: permError } = await db
      .from("role_permissions")
      .select("resource, action")
      .eq("role_id", roleObj.id);

    if (permError) {
      console.error("[GET_AUTHENTICATED_ADMIN] Failed to load permissions:", permError);
    }

    return {
      userId: profile.id,
      email: profile.email,
      fullName: profile.full_name,
      phone: profile.phone,
      isActive: profile.is_active,
      roleSlug: roleObj.slug as "super_admin" | "office_staff" | "teacher",
      roleNameBn: roleObj.name_bn,
      roleNameEn: roleObj.name_en,
      permissions: permRows || [],
    };
  } catch (error) {
    console.error("[GET_AUTHENTICATED_ADMIN] Unexpected error:", error);
    return null;
  }
}

export function checkServerPermission(
  admin: AuthenticatedAdminContext | null,
  resource: string,
  action: string
): boolean {
  if (!admin || !admin.isActive) return false;
  if (admin.roleSlug === "super_admin") return true;
  return admin.permissions.some(
    (p) => p.resource === resource && p.action === action
  );
}
