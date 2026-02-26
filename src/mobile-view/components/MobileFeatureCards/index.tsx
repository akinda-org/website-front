import { createUseStyles } from "react-jss";
import { Link } from "react-router-dom";
import { LineChartOutlined, ThunderboltOutlined } from "@ant-design/icons";
import { Paths } from "../../../router/paths";
import { Color } from "../../../assets/colors";

const useStyles = createUseStyles({
  wrap: {
    display: "flex",
    gap: 12,
    padding: "0 16px 24px",
  },
  card: {
    flex: 1,
    borderRadius: 16,
    padding: 16,
    textDecoration: "none",
    display: "flex",
    flexDirection: "column",
    justifyContent: "space-between",
    minHeight: 128,
    border: "1px solid",
    boxShadow: "0px 1px 3px 0px rgba(0,0,0,0.1), 0px 1px 2px 0px rgba(0,0,0,0.1)",
  },
  cardPurple: {
    background: "linear-gradient(143.8deg, #EEF2FF 0%, #fff 100%)",
    borderColor: "#E0E7FF",
  },
  cardGreen: {
    background: "linear-gradient(143.8deg, #ECFDF5 0%, #fff 100%)",
    borderColor: "#D0FAE5",
  },
  iconWrap: {
    width: 40,
    height: 40,
    borderRadius: "50%",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: 20,
    marginBottom: 12,
    border: "1px solid",
    background: "#fff",
    boxShadow: "0px 1px 3px 0px rgba(0,0,0,0.1), 0px 1px 2px 0px rgba(0,0,0,0.1)",
  },
  iconPurple: {
    borderColor: "#EEF2FF",
    color: Color.brand.solid,
  },
  iconGreen: {
    borderColor: "#ECFDF5",
    color: Color.success[500],
  },
  title: {
    fontSize: 16,
    fontWeight: 700,
    color: "#0f172b",
    lineHeight: "24px",
    letterSpacing: "-0.31px",
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 12,
    fontWeight: 400,
    color: "#62748e",
    lineHeight: "16px",
  },
});

const features = [
  {
    to: Paths.AKINDA_AI,
    title: "Akinda AI",
    subtitle: "Daily analysis & trends",
    icon: LineChartOutlined,
    cardClass: "cardPurple",
    iconClass: "iconPurple",
  },
  {
    to: Paths.AKINDA_AI,
    title: "Signals",
    subtitle: "AI-powered trades",
    icon: ThunderboltOutlined,
    cardClass: "cardGreen",
    iconClass: "iconGreen",
  },
];

export const MobileFeatureCards = () => {
  const classes = useStyles();

  return (
    <div className={classes.wrap}>
      {features.map(({ to, title, subtitle, icon: Icon, cardClass, iconClass }) => (
        <Link
          key={title}
          to={to}
          className={`${classes.card} ${classes[cardClass as keyof typeof classes]}`}
        >
          <div className={`${classes.iconWrap} ${classes[iconClass as keyof typeof classes]}`}>
            <Icon />
          </div>
          <div>
            <div className={classes.title}>{title}</div>
            <div className={classes.subtitle}>{subtitle}</div>
          </div>
        </Link>
      ))}
    </div>
  );
};
