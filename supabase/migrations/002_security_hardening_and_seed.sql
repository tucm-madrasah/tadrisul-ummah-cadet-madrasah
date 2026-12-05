-- ============================================================================
-- PHASE 6 SECURITY HARDENING & SEED MIGRATION
-- Fixes:
-- 1. Storage bucket policy tightening (restrict public direct upload to admission-docs)
-- 2. Database-level CHECK constraints for Attendance integrity (present + absent <= total)
-- 3. Seed canonical 5 departments & classes for accurate relational foreign keys
-- ============================================================================

-- 1. Drop permissive public insert policy on private admission-docs bucket
-- (Uploads now route strictly through rate-limited, magic-byte-verified /api/admission)
DROP POLICY IF EXISTS "Public upload admission-docs" ON storage.objects;

-- 2. Enforce Attendance Mathematical Integrity at DB level
ALTER TABLE public.attendance
  DROP CONSTRAINT IF EXISTS chk_attendance_counts;

ALTER TABLE public.attendance
  ADD CONSTRAINT chk_attendance_counts
  CHECK (present_students + absent_students <= total_students);

-- 3. Seed Canonical 5 Departments
INSERT INTO public.departments (
  slug, name_bn, name_en, name_ar,
  badge_bn, badge_en, badge_ar,
  description_bn, description_en, description_ar, display_order
) VALUES
  ('general', 'জেনারেল বিভাগ', 'General Department', 'القسم العام',
   'প্রি-প্লে – ১০ম শ্রেণি', 'Pre-Play – Class 10', 'التمهيدي – الصف العاشر',
   'আরবি, বাংলা, গণিত, ইংরেজি, কম্পিউটার ও বিজ্ঞান বিষয়ে শিক্ষার্থীদের সমান পারদর্শী করে গড়ে তোলা হয়।',
   'Equal proficiency in Arabic, Bengali, Mathematics, English, Computer, and Science.',
   'تأهيل الطلاب بكفاءة متوازنة في اللغة العربية والبنغالية والرياضيات والإنجليزية والحاسوب والعلوم.', 1),
  ('noorani', 'নূরানি বিভাগ', 'Noorani Department', 'القسم النوراني',
   '৮ মাসে সম্পন্ন', '8 Months Course', 'يكتمل في ٨ أشهر',
   'বিশুদ্ধ উচ্চারণ, তাজবীদ, প্রয়োজনীয় সূরা, হাদীস, মাসনূন দুআ এবং সুন্দর হস্তলিপির মাধ্যমে ৮ মাসে নূরানি কোর্স সম্পন্ন করা হয়।',
   '8-month foundational course covering Tajweed, essential Surahs, Hadith, Masnoon Duas, and handwriting.',
   'دورة تأسيسية مدتها ٨ أشهر تشمل التجويد والسور الأساسية والأحاديث والأدعية المسنونة.', 2),
  ('nazera', 'নাজেরা বিভাগ', 'Nazera Department', 'قسم الناظرة',
   '৩ মাসে আমপারা শেষ', 'Ampara in 3 Months', 'جزء عم في ٣ أشهر',
   'অভিজ্ঞ শিক্ষকমণ্ডলী কর্তৃক নিয়মিত মাশকের মাধ্যমে ৩ মাসে আমপারা শেষ করে পূর্ণ কুরআনুল কারীম দেখে বিশুদ্ধ তিলাওয়াত শেখানো হয়।',
   'Guided Mashq practice completing Ampara in 3 months and mastering fluent Quran recitation.',
   'تدريب منتظم بالمشق لإتمام جزء عم في ٣ أشهر وإتقان تلاوة القرآن الكريم.', 3),
  ('pre-hifz', 'প্রি-হিফজ বিভাগ', 'Pre-Hifz Department', 'قسم ما قبل التحفيظ',
   'হিফজ প্রস্তুতি স্তর', 'Hifz Preparatory', 'المرحلة التمهيدية',
   'হিফজুল কুরআনের পূর্বে শিক্ষার্থীদের উচ্চারণ, লাহান ও মুখস্থ করার সক্ষমতা তৈরির বিশেষ প্রস্তুতিমূলক বিভাগ।',
   'Specialized preparatory stage building pronunciation accuracy and memorization readiness.',
   'مرحلة تحضيرية متخصصة لبناء دقة النطق والقدرة على الحفظ.', 4),
  ('hifz', 'হিফজুল কুরআন বিভাগ', 'Hifzul Quran Department', 'قسم تحفيظ القرآن الكريم',
   'পূর্ণাঙ্গ হিফজ ও মাশক', 'Complete Hifz & Mashq', 'التحفيظ الكامل',
   'আবাসিক শিক্ষকদের নিবিড় তত্ত্বাবধানে এবং নিয়মিত মাশকের মাধ্যমে আন্তর্জাতিক মানের হাফেজে কুরআন হিসেবে গড়ে তোলা হয়।',
   'Intensive residential supervision and daily Mashq preparing students for Quran competitions.',
   'إشراف داخلي مكثف ومشق يومي لإعداد حفاظ متميزين.', 5)
ON CONFLICT (slug) DO NOTHING;

-- 4. Seed Default Classes under General Department
INSERT INTO public.classes (department_id, name_bn, name_en, name_ar, min_age_label, numeric_level)
SELECT d.id, c.bn, c.en, c.ar, c.age, c.lvl
FROM public.departments d
CROSS JOIN (VALUES
  ('প্রি-প্লে', 'Pre-Play', 'التمهيدي', '৩+', 0),
  ('প্লে', 'Play', 'روضة أولى', '৪+', 1),
  ('নার্সারি', 'Nursery', 'روضة ثانية', '৫+', 2),
  ('প্রথম শ্রেণি', 'Class 1', 'الصف الأول', '৬+', 3),
  ('দ্বিতীয় শ্রেণি', 'Class 2', 'الصف الثاني', '৭+', 4),
  ('তৃতীয় শ্রেণি', 'Class 3', 'الصف الثالث', '৮+', 5),
  ('চতুর্থ শ্রেণি', 'Class 4', 'الصف الرابع', '৯+', 6),
  ('পঞ্চম শ্রেণি', 'Class 5', 'الصف الخامس', '১০+', 7),
  ('ষষ্ঠ শ্রেণি', 'Class 6', 'الصف السادس', '১১+', 8),
  ('সপ্তম শ্রেণি', 'Class 7', 'الصف السابع', '১২+', 9),
  ('অষ্টম শ্রেণি', 'Class 8', 'الصف الثامن', '১৩+', 10),
  ('নবম শ্রেণি', 'Class 9', 'الصف التاسع', '১৪+', 11),
  ('দশম শ্রেণি', 'Class 10', 'الصف العاشر', '১৫+', 12)
) AS c(bn, en, ar, age, lvl)
WHERE d.slug = 'general'
ON CONFLICT DO NOTHING;
