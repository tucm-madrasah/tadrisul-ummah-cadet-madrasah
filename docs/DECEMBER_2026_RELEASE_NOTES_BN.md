# ডিসেম্বর ২০২৬ — Release Notes (বাংলা)

এই প্যাকেজে নিরাপদে করা হয়েছে:
- Admin login action-এ Auth/Profile/Role validation এবং server-side diagnostic logs যোগ।
- Login UI-তে Suspense boundary, exception handling এবং redirect path validation যোগ।
- Public Header, Footer এবং Gallery empty state থেকে Admin Panel shortcut সরানো।
- Root metadata-তে metadataBase, canonical, Open Graph ও Twitter metadata যোগ।
- Organization address/name/email/phone-ভিত্তিক School JSON-LD যোগ।
- Sitemap ও Robots-এর fallback domain `https://www.tucm.com` করা।

## লাইভ করার আগে অবশ্যই
1. Vercel Environment Variables-এ `NEXT_PUBLIC_SITE_URL=https://www.tucm.com` দিন—যদি এটিই প্রতিষ্ঠানের চূড়ান্ত domain হয়। অন্য domain হলে সেটিই দিন।
2. `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` সঠিক Supabase project-এর হতে হবে। Secret কখনো client-side বা GitHub-এ দেবেন না।
3. Build সফল হলেও Runtime Login, Dashboard queries, CRUD, Storage ও RLS বাস্তব Supabase-এ পরীক্ষা করতে হবে।
4. `src/app/admin/page.tsx`-এর সব table query এখনো সম্পূর্ণ permission-by-permission gated নয়; অফিস স্টাফ অ্যাকাউন্ট দেওয়ার আগে Admin Dashboard-এর read/write authorization audit আবশ্যক।
5. বর্তমান ZIP-এ package-lock.json নেই; reproducible deployment-এর জন্য package manager lockfile তৈরি করে commit করা উচিত।

এই Release Notes কোনো পূর্ণ end-to-end বা Lighthouse certification দাবি করে না।
