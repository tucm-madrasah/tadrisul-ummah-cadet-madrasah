# Production Deployment, SQL Migration, Custom Domain & Maintenance Guide

## 1. GitHub Repository Preparation & Lockfile Generation
Extract `tadrisul-ummah-cadet-madrasah-phase9.zip` and run:
```bash
cd tadrisul-ummah-cadet-madrasah-phase9
npm install
npm run typecheck
npm run lint
npm run build
git init
git add .
git commit -m "Production release: Tadrisul Ummah Cadet Madrasah"
git branch -M main
git remote add origin https://github.com/tarekjob71/tadrisul-ummah-cadet-madrasah.git
git push -u origin main
```
*(Note: Running `npm install` generates `package-lock.json` locally; commit `package-lock.json` to GitHub for reproducible Vercel builds.)*

## 2. Supabase SQL Migration Execution Order (CRITICAL)
Open **Supabase Dashboard -> SQL Editor** and execute the three migrations in this exact sequence:
1. **`supabase/migrations/001_tucm_production_schema.sql`** — Creates all 19 tables, RBAC roles (`super_admin`, `office_staff`, `teacher`), `role_permissions`, RLS policies, and storage buckets (`public-media`, `admission-docs`).
2. **`supabase/migrations/002_security_hardening_and_seed.sql`** — Drops direct public insert on `admission-docs`, adds `chk_attendance_counts`, and seeds the 5 canonical departments and 13 general classes.
3. **`supabase/migrations/003_phase8_rate_limit_and_permissions.sql`** — Creates `api_rate_limits`, atomic `check_and_increment_rate_limit` RPC (restricted strictly to `service_role`), `contact_messages` delete policy, and non-general department default classes.

## 3. Idempotent Super Admin Bootstrapping (Safe to Re-run)
1. In **Supabase Dashboard -> Authentication -> Users**, create your Super Admin user (e.g., `tadrisulummahc@gmail.com`) and copy their `UUID`.
2. Run this idempotent SQL in SQL Editor:
   ```sql
   INSERT INTO public.profiles (id, institution_id, role_id, full_name, email, is_active)
   SELECT
     '<PASTED_USER_UUID>'::uuid,
     '00000000-0000-0000-0000-000000000001'::uuid,
     r.id,
     'Super Admin',
     'tadrisulummahc@gmail.com',
     TRUE
   FROM public.roles r
   WHERE r.slug = 'super_admin'
   ON CONFLICT (id) DO UPDATE
   SET
     role_id = EXCLUDED.role_id,
     is_active = TRUE,
     updated_at = NOW();
   ```

## 4. Supabase Redirect URLs & Vercel Environment Variables
1. In **Supabase -> Authentication -> URL Configuration**:
   - **Site URL:** `https://your-vercel-project.vercel.app` (update to `https://www.tucm.com` after domain purchase)
   - **Redirect URLs:** `https://your-vercel-project.vercel.app/**` and `https://www.tucm.com/**`
2. In **Vercel -> Project Settings -> Environment Variables**:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY` *(Server-only encrypted secret — never exposed to client components)*
   - `NEXT_PUBLIC_SITE_URL`

## 5. Custom Domain (`www.tucm.com`) & SSL
1. Add `www.tucm.com` and `tucm.com` under **Vercel -> Project Settings -> Domains**.
2. Configure DNS at your registrar (`A` record `@` -> `76.76.21.21`, `CNAME` record `www` -> `cname.vercel-dns.com`). Vercel provisions SSL automatically.
