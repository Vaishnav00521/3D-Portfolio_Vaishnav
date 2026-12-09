import { FadeUp } from "@/components/motion/Reveal";
import { maDetail } from "@/data/mindAiDetail";

const a = maDetail.architecture;

/** Wireframe of the system (web client, Django backend, PostgreSQL, Celery + Redis, vault), then the automation flows. */
export function MindAiArchitecture() {
  return (
    <>
      <div className="arch arch--qc" role="group" aria-label="Architecture: the React web client calls the Django REST backend with JWT, which uses PostgreSQL, hands heavy ML work to Celery and Redis, and gets secrets from a cloud vault">
        <FadeUp className="wire" y={24}>
          <div className="wire__bar"><i /><i /><i /><b>{a.client.title}</b><em>{a.client.sub}</em></div>
          <div className="wire__body">
            {a.client.items.map((it) => <span key={it} className="node">{it}</span>)}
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
          <div className="ms__fan ms__fan--3">
            {a.fan.map((c, i) => (
              <div key={c.node} className="ms__cell">
                <span className="drop" aria-hidden="true" />
                <FadeUp className={`compose ${c.variant === "cloud" ? "compose--cloud" : ""}`} delay={420 + i * 100} y={20}>
                  <span className="compose__tag">{c.tag}</span>
                  <span className="node node--db">{c.node}</span>
                  <span className="qc__note">{c.note}</span>
                </FadeUp>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="pipes">
        <p className="arch__lab">Automation flow</p>
        {a.pipelines.map((p, pi) => (
          <FadeUp key={p.name} className="pipe" delay={pi * 120} y={22}>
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
