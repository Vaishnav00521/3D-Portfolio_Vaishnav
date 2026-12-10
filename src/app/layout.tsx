import type { Metadata } from "next";
import { Anton, Onest } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { AdaptiveGrid } from "@/components/motion/AdaptiveGrid";
import { SmoothScroll } from "@/components/motion/SmoothScroll";
import { RoomController } from "@/components/motion/RoomController";
import { Preloader } from "@/components/motion/Preloader";
import { ScopeCursor } from "@/components/motion/ScopeCursor";
import { Scenery } from "@/components/scenery/Scenery";
import { CommandPalette } from "@/components/ui/CommandPalette";
import { profile } from "@/data/profile";
import { siteUrl } from "@/lib/site";
import "./globals.css";

const anton = Anton({ variable: "--font-anton", subsets: ["latin"], weight: "400" });
const onest = Onest({ variable: "--font-onest", subsets: ["latin"], weight: ["400", "500", "600"] });

const title = "Vaishnav Shah | Java Cloud Developer";
const description = "Portfolio of Vaishnav Shah, a Java cloud developer working with Spring Boot, microservices, Azure and Oracle Cloud.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: title, template: "%s" },
  description,
  keywords: ["Java", "Spring Boot", "Azure", "Oracle Cloud", "Microservices", "Full Stack", "Portfolio"],
  authors: [{ name: profile.name }],
  openGraph: { title, description, type: "website", url: siteUrl },
  twitter: { card: "summary_large_image", title, description },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: profile.name,
  jobTitle: profile.role,
  url: siteUrl,
  address: { "@type": "PostalAddress", addressLocality: "Vadodara", addressCountry: "IN" },
  alumniOf: "Parul University",
  knowsAbout: ["Java", "Spring Boot", "Microsoft Azure", "Oracle Cloud Infrastructure", "Microservices", "Generative AI"],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning className={`${anton.variable} ${onest.variable}`}>
      <head>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
        <noscript><style>{"#preloader{display:none}.rt-i,.fu{opacity:1!important;transform:none!important}"}</style></noscript>
      </head>
      <body>
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[110] focus:rounded-lg focus:bg-accent focus:px-4 focus:py-2 focus:text-on-accent">
          Skip to content
        </a>
        <Scenery />
        <AdaptiveGrid />
        <SmoothScroll />
        <RoomController />
        <Preloader />
        <ScopeCursor />
        <CommandPalette />
        {children}
        <Analytics />
      </body>
    </html>
  );
}
