import { FadeUp } from "@/components/motion/Reveal";
import { tlDetail } from "@/data/traveloopDetail";

const a = tlDetail.architecture;

/** Wireframe of the frontend (shell, App Router pages, map engine), then the automation flow. */
export function TraveloopArchitecture() {
  return (
    <>
      <div className="arch" role="group" aria-label="Architecture: a responsive app shell navigates the Next.js App Router pages, which use React components styled by CSS design tokens, the Leaflet map engine and dummy data for Explore">
        <FadeUp className="wire" y={24}>
          <div className="wire__bar"><i /><i /><i /><b>{a.shell.title}</b><em>{a.shell.sub}</em></div>
          <div className="wire__body">
            {a.shell.items.map((it) => <span key={it} className="node">{it}</span>)}
          </div>
        </FadeUp>

        <FadeUp className="arch__link" delay={200} y={0}>
          <div className="arch__way"><span>{a.request}</span><i aria-hidden="true" /></div>
          <div className="arch__way arch__way--back"><span>{a.response}</span><i aria-hidden="true" /></div>
        </FadeUp>

        <div className="ms__right">
          <FadeUp className="wire" delay={300} y={24}>
            <div className="wire__bar"><i /><i /><i /><b>{a.app.title}</b><em>{a.app.pill}</em></div>
            <ol className="chain">
              {a.app.layers.map((l, i) => (
                <li key={l}>
                  <span className="node">{l}</span>
                  {i < a.app.layers.length - 1 && <span className="drop" aria-hidden="true" />}
                </li>
              ))}
            </ol>
          </FadeUp>
          <div className="ms__fan ms__fan--eq">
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
          <FadeUp key={p.name} className="pipe" delay={pi * 150} y={22}>
            <p className="pipe__t">{p.name}</p>
            <ol className="pipe__row">
              {p.steps.map((s, i) => (
                <li key={s}>
                  <span className="node">{s}</span>
                  {(i < p.steps.length - 1 || ("outcomes" in p && p.outcomes)) && <span className="hop" aria-hidden="true" />}
                </li>
              ))}
              {"outcomes" in p && p.outcomes && (
                <li className="pipe__branch">
                  <div className="branch branch--grid">
                    {p.outcomes.map((o) => (
                      <span key={o.label} className={`node ${o.ok ? "node--ok" : "node--no"}`}>
                        <small>{o.label}</small>{o.text}
                      </span>
                    ))}
                  </div>
                </li>
              )}
            </ol>
          </FadeUp>
        ))}
      </div>
    </>
  );
}
