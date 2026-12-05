# তাদরীসুল উম্মাহ ক্যাডেট মাদরাসা (Tadrisul Ummah Cadet Madrasah / تدريس الأمة كاديت مدرسة)

Production-Ready **Next.js 14 (App Router)**, **TypeScript**, **Tailwind CSS**, and **Supabase (PostgreSQL + RLS + Auth + Storage)** web platform with trilingual (**Bengali, English, Arabic with full LTR/RTL**) support.

## Folder Structure
```text
src/
├── app/
│   ├── layout.tsx, page.tsx, globals.css, sitemap.ts, robots.ts
│   ├── about/page.tsx
│   ├── administration/page.tsx
│   ├── academics/page.tsx
│   ├── teachers/page.tsx
│   ├── admission/page.tsx
│   ├── notices/page.tsx
│   ├── results/page.tsx
│   ├── attendance/page.tsx
│   ├── routine/page.tsx
│   ├── gallery/page.tsx
│   ├── contact/page.tsx
│   ├── privacy-policy/page.tsx
│   ├── admin/
│   │   ├── login/page.tsx
│   │   ├── page.tsx
│   │   ├── actions.ts
│   │   └── module-actions.ts
│   └── api/
│       ├── admission/route.ts
│       └── contact/route.ts
├── components/
│   ├── Header.tsx, Navigation.tsx, LanguageSwitcher.tsx, Footer.tsx, WhatsAppFloat.tsx
│   ├── HeroSection.tsx, LeadershipSection.tsx, PhotoGallerySection.tsx
│   ├── HomeViewClient.tsx, AdministrationViewClient.tsx, TeachersListClient.tsx
│   ├── PublicAcademicViews.tsx
│   └── admin/AdminFullModulesDashboard.tsx
├── context/LanguageContext.tsx
├── data/
│   ├── madrasah-data.ts
│   └── translations.ts
└── lib/
    ├── rate-limit.ts
    └── supabase/
        ├── client.ts
        ├── server.ts
        └── storage.ts
supabase/migrations/
├── 001_tucm_production_schema.sql
├── 002_security_hardening_and_seed.sql
└── 003_phase8_rate_limit_and_permissions.sql
```

## Local Setup & Verification
1. Install dependencies (generates `package-lock.json` on your machine):
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env.local` and configure Supabase keys.
3. Run static & build checks:
   ```bash
   npm run typecheck
   npm run lint
   npm run build
   ```
4. See `docs/PHASE7_DEPLOYMENT_AND_MAINTENANCE_GUIDE.md` for exact SQL migration order and Vercel deployment steps.
