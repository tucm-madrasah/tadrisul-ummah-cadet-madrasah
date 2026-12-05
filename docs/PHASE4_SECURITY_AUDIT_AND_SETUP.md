# Phase 4: Supabase Auth, RBAC & Security Verification Guide

## 1. Initial Super Admin Bootstrapping (SQL)
After executing Phase 3's `001_tucm_production_schema.sql`:
1. Open **Supabase Dashboard -> Authentication -> Users -> Add User** and create your Super Admin account (e.g., `tadrisulummahc@gmail.com`).
2. Copy the created User `UUID` and run this SQL in Supabase SQL Editor:
   ```sql
   INSERT INTO public.profiles (id, institution_id, role_id, full_name, email, is_active)
   SELECT
     '<PASTED_USER_UUID>',
     '00000000-0000-0000-0000-000000000001',
     id,
     'Super Admin',
     'tadrisulummahc@gmail.com',
     TRUE
   FROM public.roles
   WHERE slug = 'super_admin';
   ```

## 2. Security Verification Matrix
| Security Rule | Enforcement Layer | Verification Status |
|---|---|---|
| Unauthenticated `/admin` access blocked | Next.js Edge Middleware (`src/middleware.ts`) + Server Page (`redirect('/admin/login')`) | Enforced in code |
| Inactive / Suspended admin blocked | `loginAdminAction` + `getAuthenticatedAdmin()` (`is_active = TRUE`) + RLS `is_super_admin()` / `has_permission()` | Enforced in code & SQL |
| Client-side Role Tampering prevented | Role is never read from client state/localStorage; resolved strictly from `auth.uid()` -> `public.profiles` -> `public.roles` on Server & PostgreSQL RLS | Enforced in code & SQL |
| Service Role Key isolation | `createServiceRoleClient()` used exclusively inside `"use server"` actions (`src/app/admin/actions.ts`), never imported in Client Components | Enforced in code |
| Self-lockout / Self-demotion protection | `updateUserRoleOrStatusAction` rejects mutations where `targetUserId === currentAdmin.userId` | Enforced in code |
