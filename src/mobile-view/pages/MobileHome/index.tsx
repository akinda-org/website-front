import { createUseStyles } from "react-jss";
import { MobileBalanceCard } from "../../components/MobileBalanceCard";
import { MobileFeatureCards } from "../../components/MobileFeatureCards";
import { MobileNewsSection } from "../../components/MobileNewsSection";
import { useAuth } from "../../../api/auth/AuthProvider";

const useStyles = createUseStyles({
  root: {
    paddingTop: 16,
    paddingBottom: 24,
  },
});

export const MobileHome = () => {
  const classes = useStyles();
  const { token } = useAuth();

  return (
    <div className={classes.root}>
      <MobileBalanceCard showDemo={!token} />
      <MobileFeatureCards />
      <MobileNewsSection />
    </div>
  );
};
