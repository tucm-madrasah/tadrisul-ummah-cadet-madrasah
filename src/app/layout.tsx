import type { Metadata } from "next";
import {
  Hind_Siliguri,
  Plus_Jakarta_Sans,
  Noto_Naskh_Arabic,
  Amiri,
} from "next/font/google";
import "./globals.css";
import { LanguageProvider } from "@/context/LanguageContext";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import WhatsAppFloat from "@/components/WhatsAppFloat";
import { createServerSupabaseClient } from "@/lib/supabase/server";

const hindSiliguri = Hind_Siliguri({
  subsets: ["bengali", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-hind-siliguri",
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-jakarta",
});

const notoArabic = Noto_Naskh_Arabic({
  subsets: ["arabic"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-noto-arabic",
});

const amiri = Amiri({
  subsets: ["arabic"],
  weight: ["400", "700"],
  variable: "--font-amiri",
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://www.tucm.com";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/icon.png", type: "image/png", sizes: "512x512" },
    ],
    apple: [{ url: "/apple-icon.png", sizes: "180x180", type: "image/png" }],
  },
  openGraph: {
    type: "website",
    locale: "bn_BD",
    url: siteUrl,
    siteName: "Tadrisul Ummah Cadet Madrasah",
    title: "তাদরীসুল উম্মাহ ক্যাডেট মাদরাসা",
    description: "দ্বীনি জ্ঞান, সুন্দর চরিত্র, আলোকিত জীবন।",
  },
  twitter: {
    card: "summary_large_image",
    title: "তাদরীসুল উম্মাহ ক্যাডেট মাদরাসা",
    description: "দ্বীনি জ্ঞান, সুন্দর চরিত্র, আলোকিত জীবন।",
  },
  title: {
    default:
      "তাদরীসুল উম্মাহ ক্যাডেট মাদরাসা | Tadrisul Ummah Cadet Madrasah | تدريس الأمة كاديت مدرسة",
    template: "%s | তাদরীসুল উম্মাহ ক্যাডেট মাদরাসা",
  },
  description:
    "দ্বীনি জ্ঞান, সুন্দর চরিত্র, আলোকিত জীবন — তাদরীসুল উম্মাহ ক্যাডেট মাদরাসা, খরমপট্টি ও গাইটাল, কিশোরগঞ্জ।",
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  let logoUrl: string | null = null;

  try {
    const supabase = createServerSupabaseClient();
    const { data } = await supabase
      .from("site_settings")
      .select("logo_url")
      .eq("id", 1)
      .single();
    logoUrl = data?.logo_url || null;
  } catch {
    logoUrl = null;
  }

  return (
    <html
      lang="bn"
      dir="ltr"
      className={`${hindSiliguri.variable} ${plusJakarta.variable} ${notoArabic.variable} ${amiri.variable}`}
    >
      <body className="bg-surface-canvas text-brand-900 antialiased flex flex-col min-h-screen overflow-x-hidden">
        <LanguageProvider>
          <Header logoUrl={logoUrl} />
          <main className="flex-1">{children}</main>
          <Footer />
          <WhatsAppFloat />
        </LanguageProvider>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "School",
              name: "Tadrisul Ummah Cadet Madrasah",
              alternateName: "তাদরীসুল উম্মাহ ক্যাডেট মাদরাসা",
              url: siteUrl,
              email: "tadrisulummahc@gmail.com",
              telephone: ["+8801901173101", "+8801861551466"],
              address: {
                "@type": "PostalAddress",
                addressLocality: "Kishoreganj",
                addressCountry: "BD"
              },
              sameAs: ["https://facebook.com/tucmbd"]
            }).replace(/</g, "\\u003c")
          }}
        />
      </body>
    </html>
  );
}
