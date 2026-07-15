import { useTranslation } from "react-i18next";
import { EmbeddedAppFrame } from "../../components/EmbeddedAppFrame/EmbeddedAppFrame";

const GAMES_URL = "https://akinda-daily-spark.lovable.app";

export default function Games() {
  const { t } = useTranslation();

  return (
    <EmbeddedAppFrame
      src={GAMES_URL}
      title="Akinda Daily Games"
      heading={t("pages.games.pageTitle")}
    />
  );
}
