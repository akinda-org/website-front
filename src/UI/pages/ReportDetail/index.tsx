import { App } from "antd";
import { EditOutlined } from "@ant-design/icons";
import dayjs from "dayjs";
import { useMemo } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useReport } from "../../../api/services/report.hooks";
import { CopyIcon } from "../../../assets/icons";
import { Button } from "../../components/CustomAntdComponents/Button";
import { PathGenerators } from "../../../router/paths";
import styles from "./index.module.css";
import { showDataMonipulationButtonsByRole } from "../TopHalalStock/components/TopHalalStockInfo/components/Ownership/utils";
import { useAuth } from "../../../api/auth/AuthProvider";
import { Link } from "react-router-dom";

function ReportDetail() {
  const { user } = useAuth();
  const userRole = user?.role?.name;
  const { message } = App.useApp();
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const showEditBtn = showDataMonipulationButtonsByRole(userRole || "");

  const { data: reportsResponse, isLoading, error } = useReport(id || "");

  const report = useMemo(() => {
    return reportsResponse?.data;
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

  const handleEdit = () => {
    if (!id) return;
    navigate(PathGenerators.EDIT_REPORT_ID(id));
  };

  const handleBack = () => {
    navigate(-1);
  };

  return (
    <div className={styles.container}>
      {/* Back Button */}
      <div className={styles.header} style={{ marginBottom: 16 }}>
        <Button onClick={handleBack} type="default" style={{ marginBottom: 8 }}>
          ← Back
        </Button>
      </div>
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
              Stock:
              <Link to={`/symbol/${report.ticket}`}>
                <span className={styles.light}>{report.ticket}</span>
              </Link>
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
            {showEditBtn && (
              <Button icon={<EditOutlined />} onClick={handleEdit}>
                Edit
              </Button>
            )}
          </div>
        </footer>
      </article>
    </div>
  );
}

export default ReportDetail;
