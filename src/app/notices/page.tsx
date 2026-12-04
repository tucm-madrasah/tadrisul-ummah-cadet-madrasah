import React from "react";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { NoticesListClient } from "@/components/PublicAcademicViews";

export const revalidate = 30;

export default async function NoticesPage() {
  let notices: Array<{
    id: string;
    title_bn: string;
    title_en?: string | null;
    title_ar?: string | null;
    content_bn: string;
    content_en?: string | null;
    content_ar?: string | null;
    category: string;
    published_at: string;
    attachment_url?: string | null;
  }> = [];

  try {
    const supabase = createServerSupabaseClient();
    const { data } = await supabase
      .from("notices")
      .select(
        "id, title_bn, title_en, title_ar, content_bn, content_en, content_ar, category, published_at, attachment_url"
      )
      .eq("is_published", true)
      .order("is_pinned", { ascending: false })
      .order("published_at", { ascending: false });
    if (data && data.length > 0) notices = data;
  } catch {
    // Fallback
  }

  return <NoticesListClient notices={notices} />;
}
