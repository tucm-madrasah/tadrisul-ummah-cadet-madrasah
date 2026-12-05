-- ============================================================================
-- TADRISUL UMMAH CADET MADRASAH (تدريس الأمة كاديت مدرسة)
-- Production PostgreSQL Schema, RBAC Permissions, RLS & Storage
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

CREATE TABLE IF NOT EXISTS public.roles (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  slug TEXT UNIQUE NOT NULL CHECK (slug IN ('super_admin', 'office_staff', 'teacher')),
  name_bn TEXT NOT NULL,
  name_en TEXT NOT NULL,
  description TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.role_permissions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  role_id UUID NOT NULL REFERENCES public.roles(id) ON DELETE CASCADE,
  resource TEXT NOT NULL,
  action TEXT NOT NULL CHECK (action IN ('create', 'read', 'update', 'delete', 'approve')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (role_id, resource, action)
);

CREATE INDEX IF NOT EXISTS idx_role_permissions_role ON public.role_permissions(role_id);

CREATE TABLE IF NOT EXISTS public.institutions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name_bn TEXT NOT NULL,
  name_en TEXT NOT NULL,
  name_ar TEXT NOT NULL,
  foundation_bn TEXT NOT NULL,
  foundation_en TEXT NOT NULL,
  foundation_ar TEXT NOT NULL,
  slogan_bn TEXT NOT NULL,
  slogan_en TEXT NOT NULL,
  slogan_ar TEXT NOT NULL,
  established_year INTEGER NOT NULL DEFAULT 2015,
  campuses JSONB NOT NULL DEFAULT '[]'::jsonb,
  contact_phones TEXT[] NOT NULL DEFAULT ARRAY['01901-173101', '01861-551466'],
  whatsapp_number TEXT NOT NULL DEFAULT '8801997264575',
  email TEXT NOT NULL DEFAULT 'tadrisulummahc@gmail.com',
  facebook_url TEXT NOT NULL DEFAULT 'https://facebook.com/tucmbd',
  maps_url TEXT NOT NULL DEFAULT 'https://maps.app.goo.gl/k8nxkEVhnozMM8Ba6',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  institution_id UUID REFERENCES public.institutions(id) ON DELETE SET NULL,
  role_id UUID NOT NULL REFERENCES public.roles(id) ON DELETE RESTRICT,
  full_name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  phone TEXT,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_profiles_role ON public.profiles(role_id);
CREATE INDEX IF NOT EXISTS idx_profiles_active ON public.profiles(is_active);

CREATE TABLE IF NOT EXISTS public.site_settings (
  id INTEGER PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  institution_id UUID REFERENCES public.institutions(id) ON DELETE SET NULL,
  logo_url TEXT,
  hero_mode TEXT NOT NULL CHECK (hero_mode IN ('slider', 'video')) DEFAULT 'slider',
  hero_video_url TEXT,
  hero_slides JSONB NOT NULL DEFAULT '[]'::jsonb,
  chairman_photo_url TEXT,
  principal_photo_url TEXT,
  admission_open BOOLEAN NOT NULL DEFAULT TRUE,
  updated_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE OR REPLACE FUNCTION public.is_super_admin()
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
STABLE
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.profiles p
    JOIN public.roles r ON r.id = p.role_id
    WHERE p.id = auth.uid()
      AND p.is_active = TRUE
      AND r.slug = 'super_admin'
  );
$$;

CREATE OR REPLACE FUNCTION public.has_permission(target_resource TEXT, target_action TEXT)
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
STABLE
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.profiles p
    JOIN public.roles r ON r.id = p.role_id
    LEFT JOIN public.role_permissions rp ON rp.role_id = r.id
    WHERE p.id = auth.uid()
      AND p.is_active = TRUE
      AND (
        r.slug = 'super_admin'
        OR (rp.resource = target_resource AND rp.action = target_action)
      )
  );
$$;

CREATE TABLE IF NOT EXISTS public.departments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  slug TEXT UNIQUE NOT NULL,
  name_bn TEXT NOT NULL,
  name_en TEXT NOT NULL,
  name_ar TEXT NOT NULL,
  badge_bn TEXT NOT NULL,
  badge_en TEXT NOT NULL,
  badge_ar TEXT NOT NULL,
  description_bn TEXT NOT NULL,
  description_en TEXT NOT NULL,
  description_ar TEXT NOT NULL,
  display_order INTEGER NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_departments_active_order ON public.departments(is_active, display_order);

CREATE TABLE IF NOT EXISTS public.classes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  department_id UUID NOT NULL REFERENCES public.departments(id) ON DELETE RESTRICT,
  name_bn TEXT NOT NULL,
  name_en TEXT NOT NULL,
  name_ar TEXT NOT NULL,
  min_age_label TEXT,
  numeric_level INTEGER NOT NULL DEFAULT 0,
  is_admission_open BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_classes_dept ON public.classes(department_id, numeric_level);

CREATE TABLE IF NOT EXISTS public.subjects (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  class_id UUID NOT NULL REFERENCES public.classes(id) ON DELETE CASCADE,
  code TEXT,
  name_bn TEXT NOT NULL,
  name_en TEXT NOT NULL,
  name_ar TEXT NOT NULL,
  full_marks INTEGER NOT NULL DEFAULT 100 CHECK (full_marks > 0),
  pass_marks INTEGER NOT NULL DEFAULT 33 CHECK (pass_marks >= 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_subjects_class ON public.subjects(class_id);

CREATE TABLE IF NOT EXISTS public.teachers_staff (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  category TEXT NOT NULL CHECK (category IN ('teacher', 'staff')) DEFAULT 'teacher',
  department_id UUID REFERENCES public.departments(id) ON DELETE SET NULL,
  name_bn TEXT NOT NULL,
  name_en TEXT,
  name_ar TEXT,
  designation_bn TEXT NOT NULL,
  designation_en TEXT,
  designation_ar TEXT,
  qualification_bn TEXT NOT NULL,
  qualification_en TEXT,
  qualification_ar TEXT,
  photo_url TEXT,
  display_order INTEGER NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_teachers_staff_listing ON public.teachers_staff(category, is_active, display_order);

CREATE TABLE IF NOT EXISTS public.guardians (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  father_name TEXT NOT NULL,
  mother_name TEXT NOT NULL,
  guardian_phone TEXT NOT NULL CHECK (guardian_phone ~ '^01[3-9][0-9]{8}$'),
  guardian_nid TEXT UNIQUE NOT NULL CHECK (guardian_nid ~ '^[0-9]{10,17}$'),
  present_address TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_guardians_phone ON public.guardians(guardian_phone);

CREATE TABLE IF NOT EXISTS public.students (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  student_code TEXT UNIQUE NOT NULL,
  birth_reg_no TEXT UNIQUE NOT NULL CHECK (birth_reg_no ~ '^[0-9]{10,17}$'),
  name_bn TEXT NOT NULL,
  name_en TEXT NOT NULL,
  date_of_birth DATE NOT NULL,
  gender TEXT NOT NULL CHECK (gender IN ('male', 'female')),
  department_id UUID NOT NULL REFERENCES public.departments(id) ON DELETE RESTRICT,
  class_id UUID NOT NULL REFERENCES public.classes(id) ON DELETE RESTRICT,
  guardian_id UUID NOT NULL REFERENCES public.guardians(id) ON DELETE RESTRICT,
  residence_type TEXT NOT NULL CHECK (residence_type IN ('residential', 'non_residential', 'day_care')),
  campus_code TEXT NOT NULL CHECK (campus_code IN ('campus-1', 'campus-2')),
  photo_path TEXT,
  status TEXT NOT NULL CHECK (status IN ('active', 'inactive', 'graduated', 'transferred')) DEFAULT 'active',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_students_class_status ON public.students(class_id, status);
CREATE INDEX IF NOT EXISTS idx_students_guardian ON public.students(guardian_id);

CREATE TABLE IF NOT EXISTS public.admission_applications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  application_no TEXT UNIQUE NOT NULL,
  academic_year TEXT NOT NULL DEFAULT '2027',
  student_name_bn TEXT NOT NULL,
  student_name_en TEXT NOT NULL,
  date_of_birth DATE NOT NULL,
  birth_reg_no TEXT NOT NULL CHECK (birth_reg_no ~ '^[0-9]{10,17}$'),
  gender TEXT NOT NULL CHECK (gender IN ('male', 'female')),
  department_slug TEXT NOT NULL,
  applying_class_name TEXT NOT NULL,
  residence_type TEXT NOT NULL CHECK (residence_type IN ('residential', 'non_residential', 'day_care')),
  campus_code TEXT NOT NULL CHECK (campus_code IN ('campus-1', 'campus-2')),
  father_name TEXT NOT NULL,
  mother_name TEXT NOT NULL,
  guardian_phone TEXT NOT NULL CHECK (guardian_phone ~ '^01[3-9][0-9]{8}$'),
  guardian_nid TEXT NOT NULL CHECK (guardian_nid ~ '^[0-9]{10,17}$'),
  present_address TEXT NOT NULL,
  student_photo_path TEXT,
  birth_cert_path TEXT,
  status TEXT NOT NULL CHECK (status IN ('pending', 'verified', 'approved', 'rejected')) DEFAULT 'pending',
  admin_remarks TEXT,
  reviewed_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT uq_admission_birth_reg_year UNIQUE (birth_reg_no, academic_year)
);

CREATE INDEX IF NOT EXISTS idx_admission_status_created ON public.admission_applications(status, created_at DESC);

CREATE TABLE IF NOT EXISTS public.notices (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title_bn TEXT NOT NULL,
  title_en TEXT,
  title_ar TEXT,
  content_bn TEXT NOT NULL,
  content_en TEXT,
  content_ar TEXT,
  category TEXT NOT NULL DEFAULT 'সাধারণ বিজ্ঞপ্তি',
  attachment_url TEXT,
  is_pinned BOOLEAN NOT NULL DEFAULT FALSE,
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  published_at DATE NOT NULL DEFAULT CURRENT_DATE,
  created_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_notices_published ON public.notices(is_published, is_pinned DESC, published_at DESC);

CREATE TABLE IF NOT EXISTS public.attendance (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  attendance_date DATE NOT NULL DEFAULT CURRENT_DATE,
  class_id UUID REFERENCES public.classes(id) ON DELETE CASCADE,
  class_label TEXT NOT NULL,
  student_id UUID REFERENCES public.students(id) ON DELETE CASCADE,
  total_students INTEGER NOT NULL DEFAULT 0 CHECK (total_students >= 0),
  present_students INTEGER NOT NULL DEFAULT 0 CHECK (present_students >= 0),
  absent_students INTEGER NOT NULL DEFAULT 0 CHECK (absent_students >= 0),
  student_status TEXT CHECK (student_status IN ('present', 'absent', 'late', 'leave')),
  sheet_file_url TEXT,
  recorded_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_attendance_date_class ON public.attendance(attendance_date DESC, class_id);

CREATE TABLE IF NOT EXISTS public.exams (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  academic_year TEXT NOT NULL,
  class_id UUID REFERENCES public.classes(id) ON DELETE CASCADE,
  class_label TEXT NOT NULL,
  term_name_bn TEXT NOT NULL,
  term_name_en TEXT,
  term_name_ar TEXT,
  exam_date DATE,
  result_sheet_url TEXT,
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  created_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_exams_year_published ON public.exams(academic_year, is_published);

CREATE TABLE IF NOT EXISTS public.results (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  exam_id UUID NOT NULL REFERENCES public.exams(id) ON DELETE CASCADE,
  student_id UUID NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
  subject_id UUID NOT NULL REFERENCES public.subjects(id) ON DELETE RESTRICT,
  marks_obtained NUMERIC(5,2) NOT NULL CHECK (marks_obtained >= 0),
  grade TEXT,
  gpa NUMERIC(3,2),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (exam_id, student_id, subject_id)
);

CREATE INDEX IF NOT EXISTS idx_results_exam_student ON public.results(exam_id, student_id);

CREATE TABLE IF NOT EXISTS public.routines (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  academic_year TEXT NOT NULL,
  department_id UUID REFERENCES public.departments(id) ON DELETE SET NULL,
  class_id UUID REFERENCES public.classes(id) ON DELETE SET NULL,
  class_label TEXT NOT NULL,
  title_bn TEXT NOT NULL,
  title_en TEXT,
  title_ar TEXT,
  routine_file_url TEXT NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_routines_active ON public.routines(is_active, created_at DESC);

CREATE TABLE IF NOT EXISTS public.gallery (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  media_type TEXT NOT NULL CHECK (media_type = 'photo') DEFAULT 'photo',
  category TEXT NOT NULL CHECK (category IN ('campus', 'academic', 'events', 'awards')) DEFAULT 'campus',
  title_bn TEXT NOT NULL,
  title_en TEXT,
  title_ar TEXT,
  media_url TEXT NOT NULL,
  display_order INTEGER NOT NULL DEFAULT 0,
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  created_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_gallery_published ON public.gallery(is_published, category, display_order);

CREATE TABLE IF NOT EXISTS public.contact_messages (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  sender_name TEXT NOT NULL,
  phone TEXT NOT NULL CHECK (phone ~ '^01[3-9][0-9]{8}$'),
  subject TEXT NOT NULL,
  message TEXT NOT NULL,
  is_read BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_contact_messages_read ON public.contact_messages(is_read, created_at DESC);

ALTER TABLE public.roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.role_permissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.institutions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.departments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.classes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.subjects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.teachers_staff ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.guardians ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.students ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admission_applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notices ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.attendance ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.exams ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.results ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.routines ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gallery ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contact_messages ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Staff read roles" ON public.roles
  FOR SELECT USING (auth.uid() IS NOT NULL AND EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND is_active = TRUE));
CREATE POLICY "Super admin manage roles" ON public.roles
  FOR ALL USING (public.is_super_admin()) WITH CHECK (public.is_super_admin());

CREATE POLICY "Staff read permissions" ON public.role_permissions
  FOR SELECT USING (auth.uid() IS NOT NULL AND EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND is_active = TRUE));
CREATE POLICY "Super admin manage permissions" ON public.role_permissions
  FOR ALL USING (public.is_super_admin()) WITH CHECK (public.is_super_admin());

CREATE POLICY "Read own or super admin profiles" ON public.profiles
  FOR SELECT USING (id = auth.uid() OR public.is_super_admin());
CREATE POLICY "Super admin manage profiles" ON public.profiles
  FOR ALL USING (public.is_super_admin()) WITH CHECK (public.is_super_admin());

CREATE POLICY "Public read institutions" ON public.institutions FOR SELECT USING (TRUE);
CREATE POLICY "Super admin update institutions" ON public.institutions
  FOR UPDATE USING (public.is_super_admin()) WITH CHECK (public.is_super_admin());

CREATE POLICY "Public read site_settings" ON public.site_settings FOR SELECT USING (TRUE);
CREATE POLICY "Super admin update site_settings" ON public.site_settings
  FOR UPDATE USING (public.is_super_admin()) WITH CHECK (public.is_super_admin());

CREATE POLICY "Public read departments" ON public.departments
  FOR SELECT USING (is_active = TRUE OR public.has_permission('academics', 'read'));
CREATE POLICY "Admin manage departments" ON public.departments
  FOR ALL USING (public.has_permission('academics', 'update')) WITH CHECK (public.has_permission('academics', 'create'));

CREATE POLICY "Public read classes" ON public.classes FOR SELECT USING (TRUE);
CREATE POLICY "Admin manage classes" ON public.classes
  FOR ALL USING (public.has_permission('academics', 'update')) WITH CHECK (public.has_permission('academics', 'create'));

CREATE POLICY "Public read subjects" ON public.subjects FOR SELECT USING (TRUE);
CREATE POLICY "Admin manage subjects" ON public.subjects
  FOR ALL USING (public.has_permission('academics', 'update')) WITH CHECK (public.has_permission('academics', 'create'));

CREATE POLICY "Public read active teachers" ON public.teachers_staff
  FOR SELECT USING (is_active = TRUE OR public.has_permission('teachers', 'read'));
CREATE POLICY "Staff insert teachers" ON public.teachers_staff
  FOR INSERT WITH CHECK (public.has_permission('teachers', 'create'));
CREATE POLICY "Staff update teachers" ON public.teachers_staff
  FOR UPDATE USING (public.has_permission('teachers', 'update')) WITH CHECK (public.has_permission('teachers', 'update'));
CREATE POLICY "Super admin delete teachers" ON public.teachers_staff
  FOR DELETE USING (public.is_super_admin());

CREATE POLICY "Staff read guardians" ON public.guardians
  FOR SELECT USING (public.has_permission('students', 'read'));
CREATE POLICY "Staff insert update guardians" ON public.guardians
  FOR ALL USING (public.has_permission('students', 'update')) WITH CHECK (public.has_permission('students', 'create'));

CREATE POLICY "Staff read students" ON public.students
  FOR SELECT USING (public.has_permission('students', 'read'));
CREATE POLICY "Staff insert update students" ON public.students
  FOR ALL USING (public.has_permission('students', 'update')) WITH CHECK (public.has_permission('students', 'create'));

CREATE POLICY "Public submit pending admission" ON public.admission_applications
  FOR INSERT WITH CHECK (status = 'pending' AND reviewed_by IS NULL AND admin_remarks IS NULL);
CREATE POLICY "Staff view admissions" ON public.admission_applications
  FOR SELECT USING (public.has_permission('admissions', 'read'));
CREATE POLICY "Staff review admissions" ON public.admission_applications
  FOR UPDATE USING (public.has_permission('admissions', 'update'))
  WITH CHECK (status IN ('pending', 'verified', 'rejected') OR public.has_permission('admissions', 'approve'));
CREATE POLICY "Super admin delete admissions" ON public.admission_applications
  FOR DELETE USING (public.is_super_admin());

CREATE POLICY "Public read published notices" ON public.notices
  FOR SELECT USING (is_published = TRUE OR public.has_permission('notices', 'read'));
CREATE POLICY "Staff manage notices" ON public.notices
  FOR ALL USING (public.has_permission('notices', 'update')) WITH CHECK (public.has_permission('notices', 'create'));

CREATE POLICY "Public read class attendance summary" ON public.attendance
  FOR SELECT USING (student_id IS NULL OR public.has_permission('attendance', 'read'));
CREATE POLICY "Staff manage attendance" ON public.attendance
  FOR ALL USING (public.has_permission('attendance', 'update')) WITH CHECK (public.has_permission('attendance', 'create'));

CREATE POLICY "Public read published exams" ON public.exams
  FOR SELECT USING (is_published = TRUE OR public.has_permission('results', 'read'));
CREATE POLICY "Staff manage exams" ON public.exams
  FOR ALL USING (public.has_permission('results', 'update')) WITH CHECK (public.has_permission('results', 'create'));

CREATE POLICY "Public read published results" ON public.results
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM public.exams e WHERE e.id = exam_id AND e.is_published = TRUE)
    OR public.has_permission('results', 'read')
  );
CREATE POLICY "Staff manage results" ON public.results
  FOR ALL USING (public.has_permission('results', 'update')) WITH CHECK (public.has_permission('results', 'create'));

CREATE POLICY "Public read active routines" ON public.routines
  FOR SELECT USING (is_active = TRUE OR public.has_permission('routines', 'read'));
CREATE POLICY "Staff manage routines" ON public.routines
  FOR ALL USING (public.has_permission('routines', 'update')) WITH CHECK (public.has_permission('routines', 'create'));

CREATE POLICY "Public read published gallery" ON public.gallery
  FOR SELECT USING (is_published = TRUE OR public.has_permission('gallery', 'read'));
CREATE POLICY "Staff manage gallery" ON public.gallery
  FOR ALL USING (public.has_permission('gallery', 'update')) WITH CHECK (public.has_permission('gallery', 'create'));

CREATE POLICY "Public submit contact message" ON public.contact_messages
  FOR INSERT WITH CHECK (is_read = FALSE);
CREATE POLICY "Staff read contact messages" ON public.contact_messages
  FOR SELECT USING (public.has_permission('messages', 'read'));
CREATE POLICY "Staff mark contact read" ON public.contact_messages
  FOR UPDATE USING (public.has_permission('messages', 'update')) WITH CHECK (public.has_permission('messages', 'update'));

INSERT INTO public.roles (slug, name_bn, name_en, description) VALUES
  ('super_admin', 'সুপার অ্যাডমিন', 'Super Admin', 'Full control over branding, media, staff roles, approvals, and deletion'),
  ('office_staff', 'অফিস স্টাফ', 'Office Staff', 'Manage notices, teachers, results, attendance, routines, gallery, and verify admissions'),
  ('teacher', 'শিক্ষক', 'Teacher', 'Manage class attendance and exam marks')
ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.role_permissions (role_id, resource, action)
SELECT r.id, perm.resource, perm.action
FROM public.roles r
CROSS JOIN (VALUES
  ('admissions', 'read'), ('admissions', 'update'),
  ('teachers', 'read'), ('teachers', 'create'), ('teachers', 'update'),
  ('notices', 'read'), ('notices', 'create'), ('notices', 'update'),
  ('attendance', 'read'), ('attendance', 'create'), ('attendance', 'update'),
  ('results', 'read'), ('results', 'create'), ('results', 'update'),
  ('routines', 'read'), ('routines', 'create'), ('routines', 'update'),
  ('gallery', 'read'), ('gallery', 'create'), ('gallery', 'update'),
  ('messages', 'read'), ('messages', 'update')
) AS perm(resource, action)
WHERE r.slug = 'office_staff'
ON CONFLICT DO NOTHING;

INSERT INTO public.institutions (
  id, name_bn, name_en, name_ar,
  foundation_bn, foundation_en, foundation_ar,
  slogan_bn, slogan_en, slogan_ar, established_year, campuses
) VALUES (
  '00000000-0000-0000-0000-000000000001',
  'তাদরীসুল উম্মাহ ক্যাডেট মাদরাসা',
  'Tadrisul Ummah Cadet Madrasah',
  'تدريس الأمة كاديت مدرسة',
  'তাদরীসুল উম্মাহ ফাউন্ডেশন পরিচালিত',
  'Managed by Tadrisul Ummah Foundation',
  'بإدارة مؤسسة تدريس الأمة',
  'দ্বীনি জ্ঞান, সুন্দর চরিত্র, আলোকিত জীবন',
  'Islamic Knowledge, Noble Character, Enlightened Life',
  'العلم الديني، الخلق الحسن، الحياة المشرقة',
  2015,
  '[
    {"id": "campus-1", "title_bn": "ক্যাম্পাস - ১ (মূল ক্যাম্পাস)", "address_bn": "সরকারি পুকুরপাড় / সরকারি পুকুর রোড, খরমপট্টি, কিশোরগঞ্জ"},
    {"id": "campus-2", "title_bn": "ক্যাম্পাস - ২", "address_bn": "কাঁচা বাজার, পুকুরপাড়, গাইটাল, কিশোরগঞ্জ"}
  ]'::jsonb
) ON CONFLICT (id) DO NOTHING;

INSERT INTO public.site_settings (id, institution_id)
VALUES (1, '00000000-0000-0000-0000-000000000001')
ON CONFLICT (id) DO NOTHING;

INSERT INTO storage.buckets (id, name, public) VALUES ('public-media', 'public-media', TRUE) ON CONFLICT DO NOTHING;
INSERT INTO storage.buckets (id, name, public) VALUES ('admission-docs', 'admission-docs', FALSE) ON CONFLICT DO NOTHING;

CREATE POLICY "Public read public-media" ON storage.objects
  FOR SELECT USING (bucket_id = 'public-media');
CREATE POLICY "Staff upload public-media" ON storage.objects
  FOR INSERT WITH CHECK (
    bucket_id = 'public-media'
    AND (public.is_super_admin() OR public.has_permission('gallery', 'create') OR public.has_permission('notices', 'create'))
  );
CREATE POLICY "Super admin delete public-media" ON storage.objects
  FOR DELETE USING (bucket_id = 'public-media' AND public.is_super_admin());

CREATE POLICY "Staff read admission-docs" ON storage.objects
  FOR SELECT USING (bucket_id = 'admission-docs' AND public.has_permission('admissions', 'read'));
