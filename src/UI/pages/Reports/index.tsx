import { Flex, message, Popconfirm } from "antd";
import dayjs from "dayjs";
import { useState } from "react";
import Table from "../../components/CustomAntdComponents/Table";
import { TextTableValue } from "../../components/TableValues/TextTableValue/TextTableValue";
import { ReportTableTitle } from "./ReportTableTitle";
import { StatusTagTableValue } from "../../components/TableValues/StatusTagTableValue/StatusTagTableValue";
import { TableActionButton } from "../../components/TableValues/TableActionButton/TableActionButton";
import { EditIcon, TrashtIcon } from "../../../assets/icons";
import { Link } from "react-router-dom";
import { PathGenerators } from "../../../router/paths";
import {
  useReports,
  useDeleteReport,
} from "../../../api/services/report.hooks";
import type {
  Report,
  GetReportsResponse,
} from "../../../api/services/report.type";
import type { ColumnsType } from "antd/es/table";

export default function Reports() {
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const {
    data: reportsResponse,
    isLoading,
    error,
  } = useReports({
    page: currentPage,
    limit: pageSize,
  });

  const deleteReportMutation = useDeleteReport();

  const handleDeleteReport = async (reportId: string) => {
    try {
      await deleteReportMutation.mutateAsync(reportId);
      message.success("Report deleted successfully");
    } catch (error) {
      message.error("Failed to delete report");
      console.error("Delete report error:", error);
    }
  };

  const columns: ColumnsType<Report> = [
    {
      title: "Title",
      dataIndex: "title",
      key: "title",
      render: (title: string) => <TextTableValue text={title} />,
    },
    {
      title: "Author",
      dataIndex: "author",
      key: "author",
      render: (author: string) => <TextTableValue text={author} />,
    },
    {
      title: "Stock",
      dataIndex: "stock",
      key: "stock",
      render: (stock: string) => <TextTableValue text={stock} />,
    },
    {
      title: "Category",
      dataIndex: "stock_category",
      key: "stock_category",
      render: (category: string) => <TextTableValue text={category} />,
    },
    {
      title: "URL",
      dataIndex: "url",
      key: "url",
      render: (url: string) => (
        <a href={url} target="_blank" rel="noopener noreferrer">
          <TextTableValue text="View Report" />
        </a>
      ),
    },
    {
      title: "Created",
      dataIndex: "created_at",
      key: "created_at",
      render: (date: string) => (
        <TextTableValue text={dayjs(date).format("MMM DD, YYYY")} />
      ),
    },
    {
      title: "Updated",
      dataIndex: "updated_at",
      key: "updated_at",
      render: (date: string) => (
        <TextTableValue text={dayjs(date).format("MMM DD, YYYY")} />
      ),
    },
    {
      key: "actions",
      fixed: "right" as const,
      render: (record: Report) => (
        <Flex gap={2} align="center">
          <Popconfirm
            title="Delete Report"
            description="Are you sure you want to delete this report?"
            onConfirm={() => handleDeleteReport(record.id)}
            okText="Yes"
            cancelText="No"
          >
            <TableActionButton
              icon={<TrashtIcon />}
              title="Delete"
              disabled={deleteReportMutation.isPending}
            />
          </Popconfirm>
          <Link to={PathGenerators.REPORTS_DETAILS_ID(record.id)}>
            <TableActionButton icon={<EditIcon />} title="Edit" />
          </Link>
        </Flex>
      ),
    },
  ];

  if (error) {
    return <div>Error loading reports: {error.message}</div>;
  }

  const tableData =
    (reportsResponse as GetReportsResponse)?.data?.map((report: Report) => ({
      ...report,
      key: report.id,
    })) || [];

  return (
    <Table
      bordered
      scroll={{ x: 1600 }}
      columns={columns}
      dataSource={tableData}
      title={() => <ReportTableTitle />}
      loading={isLoading}
      pagination={{
        current: currentPage,
        pageSize: pageSize,
        total: (reportsResponse as GetReportsResponse)?.pagination?.total || 0,
        showSizeChanger: true,
        showQuickJumper: true,
        showTotal: (total, range) =>
          `${range[0]}-${range[1]} of ${total} reports`,
        onChange: (page, size) => {
          setCurrentPage(page);
          setPageSize(size || 10);
        },
        onShowSizeChange: (_, size) => {
          setPageSize(size);
          setCurrentPage(1);
        },
      }}
    />
  );
}
