import { CONTACTS, CONTRIBUTION_KEYS, ISSUES_URL, PULLS_URL, communityCopy, issueUrl } from "../lib/community";
import { useUiLanguage } from "../state/useUiLanguage";

/** How to contribute, acknowledgements and contact. */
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
        {CONTRIBUTION_KEYS.map(key => {
          const way = copy.ways[key];
          return <article key={key} className="community-way" data-way={key}>
            <h3>{way.title}</h3>
            <p>{way.text}</p>
            <ul>{way.steps.map(step => <li key={step}>{step}</li>)}</ul>
            <div className="community-actions">
              <a className="community-button" href={issueUrl(way)} target="_blank" rel="noopener noreferrer">{way.action} ↗</a>
              {key === "site" && <a className="community-link" href={PULLS_URL} target="_blank" rel="noopener noreferrer">{copy.pullRequests} ↗</a>}
            </div>
          </article>;
        })}
      </div>
    </section>

    <section className="community-section" aria-labelledby="community-thanks">
      <h2 id="community-thanks">{copy.thanksTitle}</h2>
      <ul className="community-thanks">{copy.thanks.map(line => <li key={line}>{line}</li>)}</ul>
    </section>

    <section className="community-section" aria-labelledby="community-contact">
      <h2 id="community-contact">{copy.contactTitle}</h2>
      <dl className="community-contact">
        <div><dt className="community-contact-lead">{copy.contactEmail}</dt>
          {CONTACTS.map(contact => <dd key={contact.email} className="community-person"><b>{contact.name}</b><span>{contact.role[locale]}</span><a href={`mailto:${contact.email}`}>{contact.email}</a></dd>)}
        </div>
        <div><dt>{copy.contactIssues}</dt><dd><a href={ISSUES_URL} target="_blank" rel="noopener noreferrer">{ISSUES_URL.replace("https://", "")} ↗</a></dd><dd className="community-muted">{copy.contactIssuesText}</dd></div>
      </dl>
    </section>
  </div>;
}
