import { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://www.tucm.com";
  const routes = [
    "",
    "/about",
    "/administration",
    "/academics",
    "/teachers",
    "/admission",
    "/notices",
    "/results",
    "/attendance",
    "/routine",
    "/gallery",
    "/contact",
    "/privacy-policy",
  ];

  return routes.map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: route === "" || route === "/notices" ? "daily" : "weekly",
    priority: route === "" ? 1 : 0.8,
  }));
}
