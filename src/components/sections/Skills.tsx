import { Section } from "@/components/ui/Section";
import { FadeUp } from "@/components/motion/Reveal";
import { skillGroups } from "@/data/skills";

export function Skills() {
  return (
    <Section id="skills" eyebrow="Toolkit" title="The stack behind the work." scene="constellation" room="sapphire">
      <div className="cells">
        {skillGroups.map((g, i) => (
          <FadeUp key={g.title} delay={(i % 4) * 90} duration={560} className="cell">
            <h3 className="skill__t">{g.title}</h3>
            <ul className="skill__l">{g.items.map((s) => <li key={s}>{s}</li>)}</ul>
          </FadeUp>
        ))}
      </div>
    </Section>
  );
}
