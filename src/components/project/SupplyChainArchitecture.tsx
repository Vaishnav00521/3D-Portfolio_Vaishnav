import { FadeUp } from "@/components/motion/Reveal";
import { scDetail } from "@/data/supplyChainDetail";

const a = scDetail.architecture;

/** Wireframe of the four layers, then the automation flow (request path, order approval, inventory alerts). */
export function SupplyChainArchitecture() {
  return (
    <>
      <div className="arch" role="group" aria-label="Architecture: the React client calls the Spring Boot API with fetch(), Coordinators trigger Flowable processes, Services handle business logic, and MySQL stores orders, inventory and fleet">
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
            <div className="wire__bar"><i /><i /><i /><b>{a.api.title}</b><em>{a.api.pill}</em></div>
            <ol className="chain">
              {a.api.layers.map((l, i) => (
                <li key={l}>
                  <span className="node">{l}</span>
                  {i < a.api.layers.length - 1 && <span className="drop" aria-hidden="true" />}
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
