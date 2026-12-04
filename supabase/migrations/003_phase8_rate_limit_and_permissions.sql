-- ============================================================================
-- PHASE 8 / PHASE 9 MIGRATION:
-- Serverless Rate Limiting (Race-Condition Free + Strict EXECUTE Permissions),
-- Contact Delete RLS & Class Metadata
-- Execution Order: Run AFTER 001_tucm_production_schema.sql and 002_security_hardening_and_seed.sql
-- ============================================================================

-- 1. Serverless-compatible Rate Limit Table
CREATE TABLE IF NOT EXISTS public.api_rate_limits (
  rate_key TEXT PRIMARY KEY CHECK (char_length(rate_key) BETWEEN 3 AND 128),
  hit_count INTEGER NOT NULL DEFAULT 1 CHECK (hit_count >= 1),
  window_start TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.api_rate_limits ENABLE ROW LEVEL SECURITY;

-- Deny all direct client/anon/authenticated access to api_rate_limits
DROP POLICY IF EXISTS "Deny direct access to api_rate_limits" ON public.api_rate_limits;
CREATE POLICY "Deny direct access to api_rate_limits" ON public.api_rate_limits
  FOR ALL USING (FALSE) WITH CHECK (FALSE);

-- 2. Race-Condition-Free Atomic Rate Limit Function with Strict Input Validation
CREATE OR REPLACE FUNCTION public.check_and_increment_rate_limit(
  p_key TEXT,
  p_max_hits INTEGER,
  p_window_seconds INTEGER
)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_now TIMESTAMPTZ := NOW();
  v_count INTEGER;
BEGIN
  -- Strict Input Validation
  IF p_key IS NULL OR char_length(trim(p_key)) < 3 OR char_length(p_key) > 128 THEN
    RAISE EXCEPTION 'Invalid rate_key parameter';
  END IF;

  IF p_max_hits IS NULL OR p_max_hits < 1 OR p_max_hits > 1000 THEN
    RAISE EXCEPTION 'Invalid max_hits parameter';
  END IF;

  IF p_window_seconds IS NULL OR p_window_seconds < 1 OR p_window_seconds > 86400 THEN
    RAISE EXCEPTION 'Invalid window_seconds parameter';
  END IF;

  -- Atomic UPSERT eliminates duplicate-insert race conditions under high concurrency
  INSERT INTO public.api_rate_limits (rate_key, hit_count, window_start)
  VALUES (trim(p_key), 1, v_now)
  ON CONFLICT (rate_key) DO UPDATE
  SET
    hit_count = CASE
      WHEN v_now - public.api_rate_limits.window_start > (p_window_seconds || ' seconds')::INTERVAL
        THEN 1
      ELSE public.api_rate_limits.hit_count + 1
    END,
    window_start = CASE
      WHEN v_now - public.api_rate_limits.window_start > (p_window_seconds || ' seconds')::INTERVAL
        THEN v_now
      ELSE public.api_rate_limits.window_start
    END
  RETURNING hit_count INTO v_count;

  RETURN v_count <= p_max_hits;
END;
$$;

-- Restrict EXECUTE permissions strictly to server-side service_role only
REVOKE ALL ON FUNCTION public.check_and_increment_rate_limit(TEXT, INTEGER, INTEGER) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.check_and_increment_rate_limit(TEXT, INTEGER, INTEGER) FROM anon;
REVOKE ALL ON FUNCTION public.check_and_increment_rate_limit(TEXT, INTEGER, INTEGER) FROM authenticated;
GRANT EXECUTE ON FUNCTION public.check_and_increment_rate_limit(TEXT, INTEGER, INTEGER) TO service_role;

-- 3. Allow Super Admin or permissioned staff to delete spam/old contact messages
DROP POLICY IF EXISTS "Staff delete contact messages" ON public.contact_messages;
CREATE POLICY "Staff delete contact messages" ON public.contact_messages
  FOR DELETE USING (public.is_super_admin() OR public.has_permission('messages', 'delete'));

-- 4. Seed non-general department default classes so Admission Mapping always resolves valid class_id
INSERT INTO public.classes (department_id, name_bn, name_en, name_ar, min_age_label, numeric_level)
SELECT d.id, d.name_bn, d.name_en, d.name_ar, 'সকল বয়স', 0
FROM public.departments d
WHERE d.slug IN ('noorani', 'nazera', 'pre-hifz', 'hifz')
  AND NOT EXISTS (
    SELECT 1 FROM public.classes c WHERE c.department_id = d.id
  );
