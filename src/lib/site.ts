// The public address of the site. It ends up in robots.txt, the sitemap, the Open Graph tags and the JSON-LD,
// so a production build refuses to run without it instead of publishing http://localhost:3000.
// Local builds: put NEXT_PUBLIC_SITE_URL=http://localhost:3000 in .env.local. Real deploys: set the real https domain.
const raw = process.env.NEXT_PUBLIC_SITE_URL;

if (!raw && process.env.NODE_ENV === "production") {
  throw new Error("NEXT_PUBLIC_SITE_URL is not set. Set it to the site's public address (see .env.example).");
}

export const siteUrl = (raw ?? "http://localhost:3000").replace(/\/$/, "");
