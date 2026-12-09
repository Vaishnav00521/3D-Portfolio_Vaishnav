import { FadeUp } from "@/components/motion/Reveal";
import { atmDetail } from "@/data/atmDetail";

const { frontend: fe, backend: be, request, response } = atmDetail.architecture;

/** Architecture as a wireframe flow chart: frontend, the request path, then the backend inside its Docker boundary. */
export function AtmArchitecture() {
  return (
    <div className="arch" role="group" aria-label="Architecture flow chart: frontend sends requests with a JWT to the backend, which reads and updates MySQL">
      <FadeUp className="wire" y={24}>
        <div className="wire__bar"><i /><i /><i /><b>Frontend</b></div>
        <div className="wire__body">
          <p className="arch__lab">Pages</p>
          <div className="arch__row">{fe.pages.map((p) => <span key={p} className="node">{p}</span>)}</div>
          <p className="arch__lab">Components</p>
          <div className="arch__row">{fe.components.map((c) => <span key={c} className="node">{c}</span>)}</div>
          <span className="node node--bridge">{fe.client}</span>
        </div>
      </FadeUp>

      <FadeUp className="arch__link" delay={200} y={0}>
        <div className="arch__way"><span>{request}</span><i aria-hidden="true" /></div>
        <div className="arch__way arch__way--back"><span>{response}</span><i aria-hidden="true" /></div>
      </FadeUp>

      <FadeUp className="compose" delay={320} y={24}>
        <span className="compose__tag">{be.compose}</span>
        <div className="wire">
          <div className="wire__bar"><i /><i /><i /><b>Backend</b><em>{be.image}</em></div>
          <ol className="chain">
            {be.layers.map((l, i) => (
              <li key={l}>
                <span className="node">{l}</span>
                {i < be.layers.length - 1 && <span className="drop" aria-hidden />}
              </li>
            ))}
          </ol>
        </div>
        <span className="drop" aria-hidden />
        <span className="node node--db">{be.database}</span>
      </FadeUp>
    </div>
  );
}
