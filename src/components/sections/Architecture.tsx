import { Section } from "@/components/ui/Section";
import { ArchitectureAtlas } from "@/components/sections/ArchitectureAtlas";
import { principles, replays } from "@/data/architectureAtlas";

/**
 * "How I think about systems": an atlas of the patterns that repeat across my projects, plus replayable flows taken
 * from each project's own architecture notes. The data is read here on the server so that only the compact result
 * reaches the browser.
 */
export function Architecture() {
  return (
    <Section id="architecture" eyebrow="Architecture" title="How I think about systems." scene="mist" room="oxblood">
      <ArchitectureAtlas principles={principles} replays={replays} />
    </Section>
  );
}
