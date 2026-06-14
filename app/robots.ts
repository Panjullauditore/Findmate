import { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/api/", "/admin/", "/dashboard/", "/setup-profile/", "/chat/", "/find/", "/global-chat/", "/notifications/", "/profile/"],
    },
    sitemap: "https://www.findmate.site/sitemap.xml",
  };
}
