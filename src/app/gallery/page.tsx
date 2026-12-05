import React from "react";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import PhotoGallerySection, { GalleryPhotoItem } from "@/components/PhotoGallerySection";

export const revalidate = 30;

export default async function GalleryPage() {
  let photos: GalleryPhotoItem[] = [];
  try {
    const supabase = createServerSupabaseClient();
    const { data } = await supabase
      .from("gallery")
      .select("id, title_bn, category, media_url")
      .eq("is_published", true)
      .order("display_order", { ascending: true });
    if (data) {
      photos = data.map((g) => ({
        id: g.id,
        title: g.title_bn,
        category: g.category,
        url: g.media_url,
      }));
    }
  } catch {
    // Fallback
  }

  return <PhotoGallerySection photos={photos} standalone={true} />;
}
