import { Table as AntTable, type TableProps } from "antd";
import classNames from "classnames";
import { createUseStyles } from "react-jss";

/**
 * Custom styles for Akinda Table, applied only for non-mobile (desktop/tablet).
 */
const useStyles = createUseStyles({
  customTable: {
    "@media (min-width: 600px)": {
      "& .ant-table-title": {
        fontSize: "18px",
        fontWeight: "600",
        borderRadius: "12px 12px 0 0 !important",
        padding: "0 !important",
      },
      "& .ant-table-cell": {
        border: "none !important",
        borderBottom: "1px solid var(--app-border) !important",
      },
      "& .ant-table-cell:last-child": {
        borderRight: "1px solid var(--app-border) !important",
      },
      "& .ant-table-thead": {
        "& .ant-table-cell": {
          background: "var(--app-surface) !important",
          padding: "12px 16px !important",
          color: "var(--app-text-heading)",
          fontWeight: "600",
          fontSize: "12px",
          border: "none",
          whiteSpace: "nowrap",
        },
      },
      "& .ant-table-tbody": {
        "& .ant-table-cell": {
          padding: "6px 16px !important",
          color: "var(--app-text)",
        },
        "& > tr:nth-child(odd) > td": {
          backgroundColor: "var(--app-surface)",
        },
        "& > tr:nth-child(even) > td": {
          backgroundColor: "var(--app-surface-muted)",
        },
      },
      "& ant-table-row:last-child": {
        borderRadius: "12px 12px 0 0 !important",
      },
      "& .ant-table-cell-row-hover": {
        background: "var(--app-surface) !important",
      },
    },
    "@media (max-width: 991px)": {
      "& .ant-table-title": {
        fontSize: "16px",
        fontWeight: "600",
        borderRadius: "12px 12px 0 0 !important",
        padding: "0 !important",
      },
      "& .ant-table-cell": {
        border: "none !important",
        borderBottom: "1px solid var(--app-border) !important",
      },
      "& .ant-table-cell:last-child": {
        borderRight: "1px solid var(--app-border) !important",
      },
      "& .ant-table-thead": {
        "& .ant-table-cell": {
          background: "var(--app-surface) !important",
          padding: "8px 12px !important",
          color: "var(--app-text-heading)",
          fontWeight: "600",
          fontSize: "11px",
          border: "none",
          whiteSpace: "nowrap",
        },
      },
      "& .ant-table-tbody": {
        "& .ant-table-cell": {
          padding: "12px 12px !important",
          fontSize: "12px",
          color: "var(--app-text)",
        },
        "& > tr:nth-child(odd) > td": {
          backgroundColor: "var(--app-surface)",
        },
        "& > tr:nth-child(even) > td": {
          backgroundColor: "var(--app-surface-muted)",
        },
      },
      "& ant-table-row:last-child": {
        borderRadius: "12px 12px 0 0 !important",
      },
      "& .ant-table-cell-row-hover": {
        background: "var(--app-surface) !important",
      },
    },
  },
});

export interface CustomTableProps<T> extends TableProps<T> {
  className?: string;
}

/**
 * Akinda Table component. Applies desktop/tablet custom styles only when not mobile.
 *
 * @template T - Row data type.
 * @param props - Table props.
 */
export function Table<T extends object>(props: CustomTableProps<T>) {
  const classes = useStyles();

  return (
    <AntTable
      bordered={false}
      {...props}
      className={classNames(classes.customTable, props.className)}
    />
  );
}

export default Table;
