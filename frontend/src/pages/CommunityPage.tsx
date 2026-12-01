import { AUTHORS, CONTACT_EMAIL, CONTRIBUTION_WAYS, ISSUES_URL, PULLS_URL, communityCopy, issueUrl } from "../lib/community";
import { useUiLanguage } from "../state/useUiLanguage";

/** How to contribute, the team, contact and acknowledgements (an open ecosystem needs a way in). */
export function CommunityPage() {
  const { locale } = useUiLanguage();
  const copy = communityCopy[locale];
  return <div className="community-page workspace-route-view">
    <div className="community-hero">
      <span className="community-eyebrow">{copy.eyebrow}</span>
      <h1>{copy.title}</h1>
      <p>{copy.intro}</p>
    </div>

    <section className="community-section" aria-labelledby="community-contribute">
      <h2 id="community-contribute">{copy.contributeTitle}</h2>
      <p className="community-lead">{copy.contributeIntro}</p>
      <div className="community-ways">
        {CONTRIBUTION_WAYS.map(way => {
          const text = copy.ways[way.key];
          return <article key={way.key} className="community-way" data-way={way.key}>
            <h3>{text.title}</h3>
            <p>{text.text}</p>
            <ul>{text.steps.map(step => <li key={step}>{step}</li>)}</ul>
            <div className="community-actions">
              <a className="community-button" href={way.template ? issueUrl(way.template) : ISSUES_URL} target="_blank" rel="noopener noreferrer">{text.action} ↗</a>
              {way.key === "site" && <a className="community-link" href={PULLS_URL} target="_blank" rel="noopener noreferrer">{copy.pullRequests} ↗</a>}
            </div>
          </article>;
        })}
      </div>
      <div className="community-admission">
        <h3>{copy.admissionTitle}</h3>
        <ol>{copy.admissionSteps.map(step => <li key={step}>{step}</li>)}</ol>
        <p>{copy.admissionNote}</p>
      </div>
    </section>

    <div className="community-columns">
      <section className="community-section" aria-labelledby="community-team">
        <h2 id="community-team">{copy.teamTitle}</h2>
        <ul className="community-authors">
          {AUTHORS.map(author => <li key={author.name}>
            {author.name}{author.equal && <sup title={copy.equalNote}>*</sup>}{author.corresponding && <sup title={copy.correspondingNote}>†</sup>}
          </li>)}
        </ul>
        <p className="community-affiliation">{copy.affiliation}</p>
        <p className="community-notes"><span><sup>*</sup> {copy.equalNote}</span><span><sup>†</sup> {copy.correspondingNote}</span></p>
      </section>

      <section className="community-section" aria-labelledby="community-contact">
        <h2 id="community-contact">{copy.contactTitle}</h2>
        <dl className="community-contact">
          <div><dt>{copy.correspondingNote} · Ziyan Huang</dt><dd><a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a></dd><dd className="community-muted">{copy.contactEmail}</dd></div>
          <div><dt>{copy.contactIssues}</dt><dd><a href={ISSUES_URL} target="_blank" rel="noopener noreferrer">{ISSUES_URL.replace("https://", "")} ↗</a></dd><dd className="community-muted">{copy.contactIssuesText}</dd></div>
        </dl>
      </section>
    </div>

    <section className="community-section" aria-labelledby="community-thanks">
      <h2 id="community-thanks">{copy.thanksTitle}</h2>
      <ul className="community-thanks">{copy.thanks.map(line => <li key={line}>{line}</li>)}</ul>
    </section>
  </div>;
}
