import { FadeUp } from "@/components/motion/Reveal";
import { vkDetail } from "@/data/vakasaDetail";

const a = vkDetail.architecture;

/** Wireframe of the system (dashboard, edge device, vehicle, cloud, messaging), then the automation flows. */
export function VakasaArchitecture() {
  return (
    <>
      <div className="arch arch--qc" role="group" aria-label="Architecture: the local dashboard talks to the edge device, which ingests OBD-II telemetry from the vehicle, runs on-device AI, and syncs to AWS IoT Core and sends SMS or push notifications only when connected">
        <FadeUp className="wire" y={24}>
          <div className="wire__bar"><i /><i /><i /><b>{a.dashboard.title}</b><em>{a.dashboard.sub}</em></div>
          <div className="wire__body">
            {a.dashboard.items.map((it) => <span key={it} className="node">{it}</span>)}
          </div>
        </FadeUp>

        <FadeUp className="arch__link" delay={200} y={0}>
          <div className="arch__way"><span>{a.request}</span><i aria-hidden="true" /></div>
          <div className="arch__way arch__way--back"><span>{a.response}</span><i aria-hidden="true" /></div>
        </FadeUp>

        <div className="ms__right">
          <FadeUp className="wire" delay={300} y={24}>
            <div className="wire__bar"><i /><i /><i /><b>{a.edge.title}</b><em>{a.edge.pill}</em></div>
            <ol className="chain">
              {a.edge.layers.map((l, i) => (
                <li key={l}>
                  <span className="node">{l}</span>
                  {i < a.edge.layers.length - 1 && <span className="drop" aria-hidden="true" />}
                </li>
              ))}
            </ol>
          </FadeUp>
          <div className="ms__fan ms__fan--3">
            {a.fan.map((c, i) => (
              <div key={c.node} className="ms__cell">
                <span className={`drop ${c.dir === "up" ? "drop--up" : ""}`} aria-hidden="true" />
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
                  {(i < p.steps.length - 1 || ("outcomes" in p && p.outcomes)) && <span className="hop" aria-hidden="true" />}
                </li>
              ))}
              {"outcomes" in p && p.outcomes && (
                <li className="pipe__branch">
                  <div className="branch">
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
