import type { ReactNode } from "react";
import { FadeUp, RevealText } from "@/components/motion/Reveal";
import { SectionScene } from "@/components/scenery/SectionScene";

/** Standard section wrapper: eyebrow, display heading and content. */
type Scene = "constellation" | "spotlight" | "rays" | "mist";
type Room = "sapphire" | "oxblood" | "aubergine" | "ivory" | "espresso";

export function Section({ id, eyebrow, title, scene, room, children }: { id: string; eyebrow: string; title: string; scene?: Scene; room?: Room; children: ReactNode }) {
  return (
    <section id={id} className="section" data-room={room}>
      {scene && <SectionScene variant={scene} />}
      <FadeUp><p className="eyebrow">{eyebrow}</p></FadeUp>
      <h2 className="h2 h2--md"><RevealText text={title} duration={900} /></h2>
      {children}
    </section>
  );
}
