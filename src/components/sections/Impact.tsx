import { Section } from "@/components/ui/Section";
import { FadeUp } from "@/components/motion/Reveal";
import { projects } from "@/data/projects";
import { certifications } from "@/data/certifications";

const stats: [string, string][] = [
  [`${projects.length}`, "Projects built, end to end"],
  [`${certifications.length}`, "Industry certifications earned"],
  ["2", "Cloud platforms: Azure and Oracle"],
  ["AZ-104", "Azure Administrator Associate"],
];

export function Impact() {
  return (
    <Section id="impact" eyebrow="By The Numbers" title="Measured in shipped work." scene="mist" room="aubergine">
      <dl className="cells">
        {stats.map(([value, label], i) => (
          <FadeUp key={label} delay={i * 110} duration={560} className="cell">
            <dd className="cell__fig display">{value}</dd>
            <dt className="cell__lab">{label}</dt>
          </FadeUp>
        ))}
      </dl>
    </Section>
  );
}
