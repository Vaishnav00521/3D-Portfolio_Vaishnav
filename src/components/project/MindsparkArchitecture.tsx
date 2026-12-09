import { FadeUp } from "@/components/motion/Reveal";
import { mindsparkDetail } from "@/data/mindsparkDetail";

const a = mindsparkDetail.architecture;

/** Wireframe of the system, then the automation flow (ingestion and query pipelines). */
export function MindsparkArchitecture() {
  return (
    <>
      <div className="arch" role="group" aria-label="Architecture: the frontend talks to the Spring Boot backend, which stores vectors in PostgreSQL with pgvector and calls Groq for answers">
        <FadeUp className="wire" y={24}>
          <div className="wire__bar"><i /><i /><i /><b>{a.frontend.title}</b><em>{a.frontend.sub}</em></div>
          <div className="wire__body">
            {a.frontend.items.map((it) => <span key={it} className="node">{it}</span>)}
          </div>
        </FadeUp>

        <FadeUp className="arch__link" delay={200} y={0}>
          <div className="arch__way"><span>{a.request}</span><i aria-hidden="true" /></div>
          <div className="arch__way arch__way--back"><span>{a.response}</span><i aria-hidden="true" /></div>
        </FadeUp>

        <div className="ms__right">
          <FadeUp className="wire" delay={300} y={24}>
            <div className="wire__bar"><i /><i /><i /><b>{a.backend.title}</b><em>{a.backend.pill}</em></div>
            <ol className="chain">
              {a.backend.layers.map((l, i) => (
                <li key={l}>
                  <span className="node">{l}</span>
                  {i < a.backend.layers.length - 1 && <span className="drop" aria-hidden="true" />}
                </li>
              ))}
            </ol>
          </FadeUp>
          <div className="ms__fan">
            <div className="ms__cell">
              <span className="drop" aria-hidden="true" />
              <FadeUp className="compose" delay={420} y={20}>
                <span className="compose__tag">{a.database.compose}</span>
                <span className="node node--db">{a.database.node}</span>
              </FadeUp>
            </div>
            <div className="ms__cell">
              <span className="drop" aria-hidden="true" />
              <FadeUp className="compose compose--cloud" delay={520} y={20}>
                <span className="compose__tag">{a.cloud.label}</span>
                <span className="node node--db">{a.cloud.node}</span>
              </FadeUp>
            </div>
          </div>
        </div>
      </div>

      <div className="pipes">
        <p className="arch__lab">Automation flow</p>
        {a.pipelines.map((p, pi) => (
          <FadeUp key={p.name} className="pipe" delay={pi * 150} y={22}>
            <p className="pipe__t">{p.name}</p>
            <ol className="pipe__row">
              {p.steps.map((s, i) => (
                <li key={s}>
                  <span className="node">{s}</span>
                  {i < p.steps.length - 1 && <span className="hop" aria-hidden="true" />}
                </li>
              ))}
            </ol>
          </FadeUp>
        ))}
      </div>
    </>
  );
}
