import {
  FeatureShowcase,
  LandingFaq,
  LandingFooter,
  MarketingHero,
  MediaRecognition,
  PromoBanner,
  TrustedBrokers,
} from "./components/landing";
import landingStyles from "./components/landing/Landing.module.css";

export default function Home() {
  return (
    <div className={landingStyles.shell}>
      <PromoBanner />
      <MarketingHero />
      <TrustedBrokers />
      <FeatureShowcase />
      <MediaRecognition />
      <LandingFaq />
      <LandingFooter />
    </div>
  );
}
