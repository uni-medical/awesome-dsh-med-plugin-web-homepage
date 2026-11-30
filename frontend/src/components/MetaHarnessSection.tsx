import { Link } from "react-router-dom";
import summary from "../data/componentSummary.json";
import { TYPE_LABELS } from "../lib/componentCopy";
import { getLandingEvidence, metaHarnessCopy } from "../lib/landing";
import { useUiLanguage } from "../state/useUiLanguage";

const evidence = getLandingEvidence(summary);
const FORMATS = ["skill", "mcp", "cli", "dsh-plugin"] as const;

/** The paper's agent decomposition, its two layers and the composer loop (Sage-Med-Harness, Fig. 1 and 3). */
export function MetaHarnessSection() {
  const { locale, formatNumber } = useUiLanguage();
  const copy = metaHarnessCopy[locale];
  const [agent, ...parts] = copy.formula;
  return <section className="meta-harness" aria-labelledby="meta-harness-title">
    <div className="landing-section-heading">
      <span className="landing-eyebrow">{copy.eyebrow}</span>
      <h2 id="meta-harness-title">{copy.title}</h2>
    </div>
    <p className="meta-intro">{copy.intro}</p>

    <div className="meta-formula" role="group" aria-label={copy.formula.map(part => part.term).join(" = ")}>
      <span className="meta-term is-result"><b>{agent.term}</b></span>
      <span className="meta-operator" aria-hidden="true">=</span>
      {parts.map((part, index) => <span key={part.term} className="meta-term-group">
        {index > 0 && <span className="meta-operator" aria-hidden="true">+</span>}
        <span className={`meta-term${index === parts.length - 1 ? " is-components" : ""}`}><b>{part.term}</b><small>{part.note}</small></span>
      </span>)}
    </div>

    <div className="meta-layers">
      <article className="meta-layer">
        <span className="meta-layer-index">01</span>
        <h3>{copy.ecosystemTitle}</h3>
        <p>{copy.ecosystemText}</p>
        <dl className="meta-stats">
          <div><dt>{copy.domainResources}</dt><dd>{formatNumber(evidence.domainResources)}</dd></div>
          <div><dt>{copy.runtimeControls}</dt><dd>{formatNumber(evidence.mechanismTotal)}</dd></div>
        </dl>
        <p className="meta-formats"><span>{copy.formats}</span>{FORMATS.map(format => <i key={format}>{TYPE_LABELS[locale][format]}</i>)}</p>
        <Link viewTransition className="meta-link" to="/marketplace">{copy.browse} ↗</Link>
      </article>

      <article className="meta-layer">
        <span className="meta-layer-index">02</span>
        <h3>{copy.composerTitle}</h3>
        <p>{copy.composerText}</p>
        <ol className="meta-loop">
          {copy.steps.map(step => <li key={step.title}>
            <b>{step.title}</b>
            <span>{step.text}</span>
            {step.to && <Link viewTransition className="meta-step-link" to={step.to}>{step.link} ↗</Link>}
          </li>)}
        </ol>
        <p className="meta-loop-note"><span aria-hidden="true">↻</span>{copy.loop}</p>
      </article>
    </div>
    <p className="meta-footnote">{copy.footnote}</p>
  </section>;
}
