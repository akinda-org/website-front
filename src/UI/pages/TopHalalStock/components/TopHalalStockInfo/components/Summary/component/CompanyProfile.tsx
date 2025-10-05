import { createUseStyles } from "react-jss";

// Интерфейс для деталей компании
interface CompanyDetail {
  label: string;
  value: string;
  isLink?: boolean;
}

// Стили для компонента
const useStyles = createUseStyles({
  container: {
    background: "#fdfdfd",
    border: "1px solid #e9eaeb",
    borderRadius: "12px",
    width: "100%",
    display: "flex",
    flexDirection: "column",
  },
  header: {
    background: "#ffffff",
    borderRadius: "12px 12px 0 0",
    padding: "20px 24px",
    borderBottom: "1px solid #e9eaeb",
  },
  headerContent: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    marginBottom: "16px",
  },
  title: {
    fontFamily: "Inter, sans-serif",
    fontSize: "18px",
    fontWeight: 600,
    lineHeight: "28px",
    color: "#181d27",
    margin: 0,
    flex: 1,
  },
  logo: {
    width: "86px",
    height: "48px",
    objectFit: "cover",
    borderRadius: "4px",
  },
  content: {
    display: "grid",
    gap: "64px",
  },
  aboutSection: {
    flex: "1",
    minWidth: "480px",
    maxWidth: "640px",
  },
  aboutText: {
    fontFamily: "Inter, sans-serif",
    fontSize: "16px",
    fontWeight: 400,
    lineHeight: "24px",
    color: "#535862",
    marginBottom: "16px",
    display: "-webkit-box",
    WebkitLineClamp: 3,
    WebkitBoxOrient: "vertical",
    overflow: "hidden",
    textOverflow: "ellipsis",
  },
  readMoreButton: {
    display: "flex",
    alignItems: "center",
    gap: "4px",
    background: "none",
    border: "none",
    cursor: "pointer",
    padding: 0,
    fontFamily: "Inter, sans-serif",
    fontSize: "14px",
    fontWeight: 600,
    lineHeight: "20px",
    color: "#6941c6",
    textDecoration: "none",
  },
  detailsSection: {
    flex: "1",
    display: "grid",
    flexWrap: "wrap",
    gap: "20px",
    gridTemplateColumns: "repeat(auto-fit, minmax(300px,1fr))",
  },
  detailItem: {
    minWidth: "160px",
    flex: "1 1",
  },
  detailLabel: {
    fontFamily: "Inter, sans-serif",
    fontSize: "14px",
    fontWeight: 500,
    lineHeight: "20px",
    color: "#535862",
    marginBottom: "4px",
  },
  detailValue: {
    fontFamily: "Inter, sans-serif",
    fontSize: "16px",
    fontWeight: 500,
    lineHeight: "24px",
    color: "#414651",
  },
  detailLink: {
    fontFamily: "Inter, sans-serif",
    fontSize: "16px",
    fontWeight: 600,
    lineHeight: "24px",
    color: "#6941c6",
    textDecoration: "none",
    display: "flex",
    alignItems: "center",
    gap: "6px",
  },
  linkIcon: {
    width: "20px",
    height: "20px",
    color: "#9e77ed",
  },
  addressValue: {
    fontFamily: "Inter, sans-serif",
    fontSize: "16px",
    fontWeight: 500,
    lineHeight: "24px",
    color: "#414651",
    flex: 1,
  },
});

// Данные о компании Amazon
const companyDetails: CompanyDetail[] = [
  {
    label: "Sector",
    value: "Consumer Discretionary",
    isLink: true,
  },
  {
    label: "Employees",
    value: "1,556,000",
  },
  {
    label: "Industry",
    value: "Broadline Retail",
    isLink: true,
  },
  {
    label: "Founded",
    value: "1994",
  },
  {
    label: "Website",
    value: "www.aboutamazon.com",
    isLink: true,
  },
  {
    label: "Phone Number",
    value: "+206 266 1000",
  },
  {
    label: "Address",
    value: "410 Terry Avenue North Seattle, WA, 98109-5210 United States",
  },
];

const aboutText = `Amazon.com, Inc. engages in the retail sale of consumer products, advertising, and subscriptions service through online and physical stores in North America and internationally. The company operates through three segments: North America, International, and Amazon Web Services (AWS). It also manufactures and sells electronic devices, including Kindle, fire tablets, fire TVs, echo, ring, blink, and eero; and develops and produces media content. In addition, the company offers programs that enable sellers to sell their products in its stores; and programs that allow authors, independent publishers, musicians, filmmakers, Twitch streamers,`;

export const CompanyProfile = () => {
  const classes = useStyles();

  return (
    <div className={classes.container}>
      <div className={classes.header}>
        <div className={classes.headerContent}>
          <h3 className={classes.title}>Company Profile</h3>
          <img
            src="http://localhost:3845/assets/51d7d50f9b381f963c3ef047a3dd22f068b8e016.png"
            alt="Amazon Logo"
            className={classes.logo}
          />
        </div>

        <div className={classes.content}>
          <div className={classes.aboutSection}>
            <p className={classes.aboutText}>{aboutText}</p>
            <button className={classes.readMoreButton}>Read more</button>
          </div>

          <div className={classes.detailsSection}>
            {companyDetails.map((detail, index) => (
              <div key={index} className={classes.detailItem}>
                <div className={classes.detailLabel}>{detail.label}</div>
                {detail.isLink ? (
                  <a
                    href="#"
                    className={classes.detailLink}
                    onClick={(e) => e.preventDefault()}
                  >
                    {detail.value}
                    <svg
                      className={classes.linkIcon}
                      viewBox="0 0 20 20"
                      fill="currentColor"
                    >
                      <path
                        fillRule="evenodd"
                        d="M3 10a.75.75 0 01.75-.75h10.5a.75.75 0 010 1.5H3.75A.75.75 0 013 10z"
                        clipRule="evenodd"
                      />
                      <path
                        fillRule="evenodd"
                        d="M10 3a.75.75 0 01.75.75v10.5a.75.75 0 01-1.5 0V3.75A.75.75 0 0110 3z"
                        clipRule="evenodd"
                      />
                    </svg>
                  </a>
                ) : detail.label === "Address" ? (
                  <div className={classes.addressValue}>{detail.value}</div>
                ) : (
                  <div className={classes.detailValue}>{detail.value}</div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
