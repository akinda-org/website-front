import { createUseStyles } from "react-jss";
import { Color } from "../../../../assets/colors";

const useStyles = createUseStyles({
  footer: {
    flexShrink: 0,
    width: "100%",
    padding: "16px 24px 24px",
    borderTop: `1px solid ${Color.border.secondary}`,
    background: "#FFFFFF",
    "@media (max-width: 1167px)": {
      padding: "12px 16px 20px",
    },
  },
  inner: {
    maxWidth: 1200,
    margin: "0 auto",
    fontSize: 13,
    color: Color.text.quaternary["500"],
    textAlign: "center",
  },
});

export const Footer = () => {
  const classes = useStyles();
  const year = new Date().getFullYear();

  return (
    <footer className={classes.footer} role="contentinfo">
      <div className={classes.inner}>
        © {year} Akinda. All rights reserved.
      </div>
    </footer>
  );
};
