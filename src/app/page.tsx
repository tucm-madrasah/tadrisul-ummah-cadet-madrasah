import React from "react";
import { createServiceRoleClient } from "@/lib/supabase/server";
import HomeViewClient from "@/components/HomeViewClient";

export const dynamic = "force-dynamic";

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
    const db = createServiceRoleClient();
    const [settingsRes, noticeRes, galleryRes] = await Promise.all([
      db.from("site_settings").select("*").eq("id", 1).single(),
      db
        .from("notices")
        .select("title_bn")
        .eq("is_published", true)
        .order("is_pinned", { ascending: false })
        .order("published_at", { ascending: false })
        .limit(1)
        .maybeSingle(),
      db
        .from("gallery")
        .select("*")
        .order("display_order", { ascending: true })
        .order("created_at", { ascending: false }),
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
      galleryPhotos = galleryRes.data
        .filter((g) => {
          const pub =
            g.is_published === undefined || g.is_published === null
              ? true
              : Boolean(g.is_published);
          const url = g.media_url || g.image_url || g.url;
          return pub && Boolean(url);
        })
        .map((g) => ({
          id: String(g.id),
          title: String(g.title_bn || g.title || "ছবি"),
          category: String(g.category || "campus"),
          url: String(g.media_url || g.image_url || g.url),
        }));
    }
  } catch (err) {
    console.error("HomePage load error:", err);
  }

  return (
    <HomeViewClient
      settings={settings}
      latestNoticeTitle={latestNoticeTitle}
      galleryPhotos={galleryPhotos}
    />
  );
}
