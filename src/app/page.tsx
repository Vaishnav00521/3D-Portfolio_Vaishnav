import { SiteNav } from "@/components/sections/SiteNav";
import { Hero } from "@/components/sections/Hero";
import { Marquee } from "@/components/sections/Marquee";
import { Story } from "@/components/sections/Story";
import { Loadout } from "@/components/sections/Loadout";
import { Skills } from "@/components/sections/Skills";
import { Experience } from "@/components/sections/Experience";
import { Projects } from "@/components/sections/Projects";
import { Architecture } from "@/components/sections/Architecture";
import { Impact } from "@/components/sections/Impact";
import { Credentials } from "@/components/sections/Credentials";
import { ContactFooter } from "@/components/sections/ContactFooter";

export default function Home() {
  return (
    <>
      <SiteNav />
      <main id="main" style={{ position: "relative", width: "100%", overflowX: "clip" }}>
        <Hero />
        <Marquee />
        <Story />
        <Loadout />
        <Skills />
        <Experience />
        <Projects />
        <Architecture />
        <Impact />
        <Credentials />
      </main>
      <ContactFooter />
    </>
  );
}
