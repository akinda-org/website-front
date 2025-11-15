import { HomeHero } from "./components/HomeHero";
import { HomeTablesSection } from "./components/HomeTablesSection";
import styles from "./Home.module.css";

export default function Home() {
  return (
    <div className={styles.container}>
      <HomeHero />
      <HomeTablesSection />
    </div>
  );
}
