import { useState } from "react";
import { Table, Checkbox } from "antd";
import { createUseStyles } from "react-jss";
import styles from "./Fillings.module.css";

// Интерфейс для данных о подаче документов
interface FilingData {
  key: string;
  filingDate: string;
  documentDate: string;
  form: string;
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
    background: "var(--app-surface)",
    borderRadius: "12px 12px 0 0",
    padding: "20px 24px",
    borderBottom: "1px solid #e9eaeb",
  },
  headerContent: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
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
  checkboxGroup: {
    display: "flex",
    gap: "8px",
    alignItems: "center",
  },
  checkboxItem: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
  },
  checkboxLabel: {
    fontFamily: "Inter, sans-serif",
    fontSize: "14px",
    fontWeight: 500,
    lineHeight: "20px",
    color: "#414651",
    margin: 0,
  },
  tableContainer: {
    background: "var(--app-surface)",
    borderRadius: "0 0 12px 12px",
  },
  formBadge: {
    display: "inline-flex",
    alignItems: "center",
    padding: "2px 6px",
    background: "var(--app-surface)",
    border: "1px solid #d5d7da",
    borderRadius: "6px",
    fontFamily: "Inter, sans-serif",
    fontSize: "12px",
    fontWeight: 500,
    lineHeight: "18px",
    color: "#414651",
  },
  paginationContainer: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: "12px",
    padding: "12px 24px 16px",
    background: "var(--app-surface)",
  },
  paginationButton: {
    background: "var(--app-surface)",
    border: "1px solid #d5d7da",
    borderRadius: "8px",
    padding: "8px 12px",
    fontFamily: "Inter, sans-serif",
    fontSize: "14px",
    fontWeight: 600,
    lineHeight: "20px",
    color: "#414651",
    cursor: "pointer",
    boxShadow:
      "0px 0px 0px 1px inset rgba(10,13,18,0.18), 0px -2px 0px 0px inset rgba(10,13,18,0.05)",
  },
  paginationInfo: {
    fontFamily: "Inter, sans-serif",
    fontSize: "14px",
    fontWeight: 500,
    lineHeight: "20px",
    color: "#414651",
  },
});

// Данные о подаче документов
const filingData: FilingData[] = [
  {
    key: "1",
    filingDate: "2025.05.01",
    documentDate: "2025.05.01",
    form: "10-K",
  },
  {
    key: "2",
    filingDate: "2025.05.01",
    documentDate: "2025.05.01",
    form: "10-Q",
  },
  {
    key: "3",
    filingDate: "2025.05.01",
    documentDate: "2025.05.01",
    form: "10-K",
  },
  {
    key: "4",
    filingDate: "2025.05.01",
    documentDate: "2025.05.01",
    form: "10-K",
  },
  {
    key: "5",
    filingDate: "2025.05.01",
    documentDate: "2025.05.01",
    form: "10-Q",
  },
  {
    key: "6",
    filingDate: "2025.05.01",
    documentDate: "2025.05.01",
    form: "10-K",
  },
  {
    key: "7",
    filingDate: "2025.05.01",
    documentDate: "2025.05.01",
    form: "10-K",
  },
  {
    key: "8",
    filingDate: "2025.05.01",
    documentDate: "2025.05.01",
    form: "10-K",
  },
];

export const Fillings = () => {
  const classes = useStyles();
  const [selectedTypes, setSelectedTypes] = useState<string[]>([
    "10-K",
    "10-Q",
  ]);
  const [currentPage, setCurrentPage] = useState(1);

  // Обработчик изменения чекбоксов
  const handleCheckboxChange = (formType: string, checked: boolean) => {
    if (checked) {
      setSelectedTypes([...selectedTypes, formType]);
    } else {
      setSelectedTypes(selectedTypes.filter((type) => type !== formType));
    }
  };

  // Фильтрация данных на основе выбранных типов
  const filteredData = filingData.filter((item) =>
    selectedTypes.includes(item.form)
  );

  // Конфигурация колонок таблицы
  const columns = [
    {
      title: "Filing date",
      dataIndex: "filingDate",
      key: "filingDate",
      render: (text: string) => (
        <span
          style={{
            fontFamily: "Inter, sans-serif",
            fontSize: "14px",
            fontWeight: 400,
            lineHeight: "20px",
            color: "#535862",
          }}
        >
          {text}
        </span>
      ),
    },
    {
      title: "Document date",
      dataIndex: "documentDate",
      key: "documentDate",
      render: (text: string) => (
        <span
          style={{
            fontFamily: "Inter, sans-serif",
            fontSize: "14px",
            fontWeight: 400,
            lineHeight: "20px",
            color: "#535862",
          }}
        >
          {text}
        </span>
      ),
    },
    {
      title: "Form",
      dataIndex: "form",
      key: "form",
      render: (form: string) => (
        <span className={classes.formBadge}>{form}</span>
      ),
    },
  ];

  return (
    <div className={classes.container}>
      <div className={classes.header}>
        <div className={classes.headerContent}>
          <h3 className={classes.title}>Amazon.com Inc Filings</h3>

          <div className={classes.checkboxGroup}>
            <div className={classes.checkboxItem}>
              <Checkbox
                checked={selectedTypes.includes("10-K")}
                onChange={(e) => handleCheckboxChange("10-K", e.target.checked)}
                style={{
                  width: "16px",
                  height: "16px",
                  borderRadius: "4px",
                }}
              />
              <span className={classes.checkboxLabel}>10-K</span>
            </div>

            <div className={classes.checkboxItem}>
              <Checkbox
                checked={selectedTypes.includes("10-Q")}
                onChange={(e) => handleCheckboxChange("10-Q", e.target.checked)}
                style={{
                  width: "16px",
                  height: "16px",
                  borderRadius: "4px",
                }}
              />
              <span className={classes.checkboxLabel}>10-Q</span>
            </div>

            <div className={classes.checkboxItem}>
              <Checkbox
                checked={selectedTypes.includes("Form 4")}
                onChange={(e) =>
                  handleCheckboxChange("Form 4", e.target.checked)
                }
                style={{
                  width: "16px",
                  height: "16px",
                  borderRadius: "4px",
                }}
              />
              <span className={classes.checkboxLabel}>Form 4</span>
            </div>

            <div className={classes.checkboxItem}>
              <Checkbox
                checked={selectedTypes.includes("Others")}
                onChange={(e) =>
                  handleCheckboxChange("Others", e.target.checked)
                }
                style={{
                  width: "16px",
                  height: "16px",
                  borderRadius: "4px",
                }}
              />
              <span className={classes.checkboxLabel}>Others</span>
            </div>
          </div>
        </div>
      </div>

      <div className={classes.tableContainer}>
        <Table
          columns={columns}
          dataSource={filteredData}
          pagination={false}
          showHeader={true}
          className={styles.customTable}
        />

        <div className={classes.paginationContainer}>
          <button
            className={classes.paginationButton}
            onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
            disabled={currentPage === 1}
          >
            Previous
          </button>

          <span className={classes.paginationInfo}>
            Page {currentPage} of 10
          </span>

          <button
            className={classes.paginationButton}
            onClick={() => setCurrentPage(Math.min(10, currentPage + 1))}
            disabled={currentPage === 10}
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
};
