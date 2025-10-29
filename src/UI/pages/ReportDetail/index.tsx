import { useMemo } from "react";
import { useParams } from "react-router-dom";
import { useReports } from "../../../api/services/report.hooks";
import styles from "./index.module.css";
import { Button } from "../../components/CustomAntdComponents/Button";
import { CopyIcon } from "../../../assets/icons";
import { App } from "antd";
import dayjs from "dayjs";

function ReportDetail() {
  const { message } = App.useApp();
  const { id } = useParams<{ id: string }>();

  const {
    data: reportsResponse,
    isLoading,
    error,
  } = useReports({
    stock_id: id || "",
    limit: 10,
    page: 1,
  });

  const report = useMemo(() => {
    return reportsResponse?.data?.[0];
  }, [reportsResponse]);

  if (isLoading) {
    return <div>Loading report...</div>;
  }

  if (error) {
    return <div>Error loading report: {error.message}</div>;
  }

  if (!report) {
    return <div>Report not found</div>;
  }

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      message.success("Page link copied to clipboard!");
    } catch (err) {
      message.error("Failed to copy the link.");
    }
  };

  return (
    <div className={styles.container}>
      <article>
        <header className={styles.header}>
          {/* <ul className={styles.categories}>
            <li className={styles.category}>kemayapti</li>
            <li className={styles.category}>test</li>
            <li className={styles.category}>multiple qilish kerak</li>
          </ul> */}
          <h1 className={styles.title}>{report.title}</h1>
          <ul className={styles.breadcrumb}>
            <li className={styles.breadItem}>
              {dayjs(report.created_at).format("MMM DD, YYYY h:mm A")}
            </li>
            •<li className={styles.breadItem}>{report.author}</li>•
            <li className={styles.breadItem}>
              Stock: <span className={styles.light}>{report.ticket}</span>
            </li>
          </ul>
        </header>
        <img className={styles.cover} src={report.url} />
        <p
          className={styles.text}
          dangerouslySetInnerHTML={{ __html: report.bio }}
        />
        <footer className={styles.footer}>
          <div className={styles.buttons}>
            <Button icon={<CopyIcon />} onClick={handleCopyLink}>
              Copy link
            </Button>
          </div>
        </footer>
      </article>
    </div>
  );
}

export default ReportDetail;
