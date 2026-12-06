import React from "react";
import { createServiceRoleClient } from "@/lib/supabase/server";
import PhotoGallerySection, { GalleryPhotoItem } from "@/components/PhotoGallerySection";

export const dynamic = "force-dynamic";

export default async function GalleryPage() {
  let photos: GalleryPhotoItem[] = [];

  try {
    const db = createServiceRoleClient();
    const { data, error } = await db
      .from("gallery")
      .select("*")
      .order("display_order", { ascending: true })
      .order("created_at", { ascending: false });

    if (!error && Array.isArray(data)) {
      photos = data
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
    console.error("GalleryPage load error:", err);
  }

  return <PhotoGallerySection photos={photos} standalone={true} />;
}
