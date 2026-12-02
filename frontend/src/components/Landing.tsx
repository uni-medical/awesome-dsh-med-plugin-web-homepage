import { Link } from "react-router-dom";
import { Brand } from "./Brand";
import { ComponentConstellation } from "./ComponentConstellation";
import { ThemeToggle } from "./ThemeToggle";
import { UPSTREAM_URL } from "../lib/community";
import { landingCopy } from "../lib/landing";
import { useUiLanguage } from "../state/useUiLanguage";

const repositoryUrl = UPSTREAM_URL;

export function LandingHeader() {
  const { zh, toggleLocale } = useUiLanguage();
  return <nav className="landing-header" aria-label={zh ? "首页导航" : "Home navigation"}>
    <Brand/>
    <div className="landing-nav-links">
      <a className="landing-path-link" href="#research-path">{zh ? "研究路径" : "Research path"}</a>
      <Link viewTransition to="/marketplace">{zh ? "组件生态" : "Components"}</Link>
      <Link viewTransition to="/community">{zh ? "社区与贡献" : "Community"}</Link>
      <button type="button" onClick={toggleLocale} aria-label={zh ? "切换英文" : "Switch to Chinese"}>{zh ? "EN" : "中文"}</button>
      <ThemeToggle/>
      <a className="landing-github" href={repositoryUrl}>GitHub ↗</a>
    </div>
  </nav>;
}

export function LandingMotionLayer() {
  return <div className="landing-motion" aria-hidden="true"><i className="landing-orbit orbit-one"/><i className="landing-orbit orbit-two"/><div className="landing-halo"/></div>;
}

export function LandingHero() {
  const { locale } = useUiLanguage();
  const copy = landingCopy[locale];
  return <section className="landing-hero">
    <div className="landing-hero-copy"><span className="landing-eyebrow">{copy.eyebrow}</span><h1>{copy.title}<span>{copy.titleAccent}</span></h1><p>{copy.description}</p>
      <div className="landing-actions"><Link viewTransition className="landing-primary" to="/marketplace">{copy.browse}<span aria-hidden="true">↗</span></Link><a className="landing-secondary" href={repositoryUrl}>GitHub <span aria-hidden="true">↗</span></a></div>
      <a className="landing-explore" href="#research-path"><span aria-hidden="true">↓</span>{copy.explore}</a>
    </div>
    <ComponentConstellation/>
  </section>;
}
