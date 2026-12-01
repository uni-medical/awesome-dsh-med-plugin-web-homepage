import { LandingHeader, LandingHero, LandingMotionLayer } from "../components/Landing";
import { MetaHarnessSection } from "../components/MetaHarnessSection";
import { ScrollJourney } from "../components/ScrollJourney";
import { useUiLanguage } from "../state/useUiLanguage";
import "../styles/landing.css";

export function HomePage() {
  const { locale } = useUiLanguage();
  return <main className="home landing-page">
    <LandingMotionLayer/>
    <LandingHeader/>
    <LandingHero/>
    <MetaHarnessSection/>
    <div id="research-path"><ScrollJourney language={locale}/></div>
  </main>;
}
