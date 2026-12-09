// Set NEXT_PUBLIC_SITE_URL to the real domain once it exists.
export const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");
