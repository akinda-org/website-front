import { useAuth } from "../../../../../../../api/auth/AuthProvider";
import { LockDisplay } from "../../../../../../components/LockDisplay/LockDisplay";
import { SwotAnalysis } from "./components/SwotAnalysis";
import styles from "./index.module.css";

export default function Swot() {
  const { user } = useAuth();

  if (!user) {
    return <LockDisplay />;
  }

  return (
    <div className={styles.wrapper}>
      <SwotAnalysis />
    </div>
  );
}
