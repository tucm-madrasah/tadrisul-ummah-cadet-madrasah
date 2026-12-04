import React from "react";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import AdministrationViewClient from "@/components/AdministrationViewClient";

export const revalidate = 30;

export default async function AdministrationPage() {
  let chairmanPhotoUrl: string | null = null;
  let principalPhotoUrl: string | null = null;

  try {
    const supabase = createServerSupabaseClient();
    const { data } = await supabase
      .from("site_settings")
      .select("chairman_photo_url, principal_photo_url")
      .eq("id", 1)
      .single();

    chairmanPhotoUrl = data?.chairman_photo_url || null;
    principalPhotoUrl = data?.principal_photo_url || null;
  } catch {
    // Graceful fallback
  }

  return (
    <AdministrationViewClient
      chairmanPhotoUrl={chairmanPhotoUrl}
      principalPhotoUrl={principalPhotoUrl}
    />
  );
}
