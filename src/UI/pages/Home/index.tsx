import { HomeHero } from "./components/HomeHero";
import { HomeTablesSection } from "./components/HomeTablesSection";
import { OneDayPerfomance } from "./components/OneDayPerfomance/OneDayPerfomance";
import { QuotesCards } from "./components/QuotesCards/QuotesCards";
import styles from "./Home.module.css";

export default function Home() {
  return (
    <div className={styles.container}>
      <QuotesCards />
      <HomeHero />
      <HomeTablesSection />
      <OneDayPerfomance />
      {/*  */}
    </div>
  );
}
