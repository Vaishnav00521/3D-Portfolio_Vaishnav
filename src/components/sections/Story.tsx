import { FadeUp, RevealText } from "@/components/motion/Reveal";
import { SectionScene } from "@/components/scenery/SectionScene";
import { profile } from "@/data/profile";

const principles = [
  ["Java at the core", "Core Java, J2EE and solid OOP underpin everything, with Spring Boot, Spring MVC, Spring Security and Hibernate on top."],
  ["Cloud-native by default", "Containers with Docker and deployments on Azure and Oracle Cloud, backed by the AZ-104 Azure Administrator and OCI DevOps Professional certifications."],
  ["Secure by design", "Stateless JWT authentication, role-based access control and Spring Security go in from the first endpoint, never bolted on afterwards."],
  ["AI where it earns its place", "From an agentic NLP assistant to multi-model LLM orchestration with Gemini, Groq and Ollama: AI that does real work, not demos."],
];

export function Story() {
  return (
    <section id="story" className="section" data-room="sapphire">
      <SectionScene variant="about" />
      <div className="story">
        <div className="story__l">
          <FadeUp><p className="eyebrow">The Story</p></FadeUp>
          <h2 className="h2"><RevealText text="Cloud-native by conviction." duration={900} /></h2>
          <FadeUp as="p" delay={200} className="lead">
            I&apos;m a Computer Science student in {profile.location.split(",")[0]} who treats every project like production. Starting from core Java and OOP, I grew into Spring Boot services, REST APIs and microservices, and now ship them on Azure and Oracle Cloud with Docker and AI built in. I turn complex requirements into software that actually runs.
          </FadeUp>
        </div>
        <ul className="story__r principles">
          {principles.map(([t, d], i) => (
            <FadeUp key={t} as="li" delay={i * 90} duration={560} className="principle">
              <span className="principle__n">{String(i + 1).padStart(2, "0")}</span>
              <div>
                <h3 className="principle__t">{t}</h3>
                <p className="principle__d">{d}</p>
              </div>
            </FadeUp>
          ))}
        </ul>
      </div>

      <FadeUp className="edu">
        <div><p className="eyebrow">Education</p><p className="edu__v">{profile.education.degree}</p></div>
        <div><p className="eyebrow">University</p><p className="edu__v">{profile.education.school}</p></div>
        <div><p className="eyebrow">Graduation</p><p className="edu__v">{profile.education.graduation.replace("Expected ", "")}</p></div>
      </FadeUp>
    </section>
  );
}
