import React from "react";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import HomeViewClient from "@/components/HomeViewClient";

export const revalidate = 30;

export default async function HomePage() {
  let settings = {
    heroMode: "slider" as "slider" | "video",
    heroVideoUrl: null as string | null,
    heroSlides: [] as string[],
    chairmanPhoto: null as string | null,
    principalPhoto: null as string | null,
  };
  let latestNoticeTitle: string | null = null;
  let galleryPhotos: Array<{
    id: string;
    title: string;
    category: string;
    url: string;
  }> = [];

  try {
    const supabase = createServerSupabaseClient();
    const [settingsRes, noticeRes, galleryRes] = await Promise.all([
      supabase.from("site_settings").select("*").eq("id", 1).single(),
      supabase
        .from("notices")
        .select("title_bn")
        .eq("is_published", true)
        .order("is_pinned", { ascending: false })
        .order("published_at", { ascending: false })
        .limit(1)
        .maybeSingle(),
      supabase
        .from("gallery")
        .select("id, title_bn, category, media_url")
        .eq("is_published", true)
        .order("display_order", { ascending: true })
        .limit(12),
    ]);

    if (settingsRes.data) {
      settings = {
        heroMode: settingsRes.data.hero_mode || "slider",
        heroVideoUrl: settingsRes.data.hero_video_url || null,
        heroSlides: Array.isArray(settingsRes.data.hero_slides)
          ? settingsRes.data.hero_slides
          : [],
        chairmanPhoto: settingsRes.data.chairman_photo_url || null,
        principalPhoto: settingsRes.data.principal_photo_url || null,
      };
    }

    if (noticeRes.data) {
      latestNoticeTitle = noticeRes.data.title_bn;
    }

    if (galleryRes.data) {
      galleryPhotos = galleryRes.data.map((g) => ({
        id: g.id,
        title: g.title_bn,
        category: g.category,
        url: g.media_url,
      }));
    }
  } catch {
    // Fallback if env vars not set yet
  }

  return (
    <HomeViewClient
      settings={settings}
      latestNoticeTitle={latestNoticeTitle}
      galleryPhotos={galleryPhotos}
    />
  );
}
