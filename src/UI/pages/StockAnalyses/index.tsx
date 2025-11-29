import React from "react";
import { Link } from "react-router-dom";
import { Color } from "../../../assets/colors";
import { EditIcon, TrashtIcon } from "../../../assets/icons";
import { PathGenerators } from "../../../router/paths";
import Table from "../../components/CustomAntdComponents/Table";
import { TableActionButton } from "../../components/TableValues/TableActionButton/TableActionButton";
import { TextTableValue } from "../../components/TableValues/TextTableValue/TextTableValue";
import { StockAnalysesTableTitle } from "./StockAnalysesTableTitle";
import { useAuth } from "../../../api/auth/hooks";
import {
  useStockAnalyses,
  useDeleteStockAnalysis,
} from "../../../api/services/stock-analysis.hooks";
import type {
  StockAnalysis,
  GetStockAnalysesResponse,
} from "../../../api/services/stock-analysis.type";
import { useState } from "react";
import { Flex, App, Popconfirm } from "antd";
import dayjs from "dayjs";
import { StockAnalyticsEditModal } from "./components/StockAnalyticsEditModal/StockAnalyticsEditModal";
import { useQueryState } from "nuqs";
import { Tag } from "../../components/Tag/Tag";
import { getSignalTagColor } from "../TopHalalStock/components/TopHalalStockInfo/components/Ownership/utils";

/**
 * Returns Ant Design Tag color for common signal values.
 */

export default function StockAnalyses() {
  const { message } = App.useApp();
  const { user } = useAuth();
  const userRole = user?.role?.name;
  const showDataMonipulationButtons = userRole === "super-admin";

  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedAnalysis, setSelectedAnalysis] =
    useState<StockAnalysis | null>(null);

  const [selectedCategory] = useQueryState("category", {
    defaultValue: "all",
  });

  const {
    data: stockAnalysesResponse,
    isLoading,
    error,
  } = useStockAnalyses({
    page: currentPage,
    limit: pageSize,
    category_id: selectedCategory === "all" ? undefined : selectedCategory,
  });

  const deleteStockAnalysisMutation = useDeleteStockAnalysis();

  const handleDeleteStockAnalysis = async (analysisId: string) => {
    try {
      await deleteStockAnalysisMutation.mutateAsync(analysisId);
      message.success("Stock analysis deleted successfully");
    } catch (error) {
      message.error("Failed to delete stock analysis");
      console.error("Delete stock analysis error:", error);
    }
  };

  const handleEditClick = (record: StockAnalysis) => {
    setSelectedAnalysis(record);
    setIsModalOpen(true);
  };

  const handleModalCancel = () => {
    setIsModalOpen(false);
    setSelectedAnalysis(null);
  };

  const handleModalSave = () => {
    setIsModalOpen(false);
    setSelectedAnalysis(null);
  };

  const baseColumns = [
    {
      title: "Company",
      dataIndex: "company",
      key: "company",
      ellipsis: true,
      render: (company: string) => <div title={company}>{company}</div>,
    },
    {
      title: "Sector",
      dataIndex: "sector",
      key: "sector",
      render: (sector: string) => <TextTableValue text={sector || "-"} />,
    },
    {
      title: "Ticker",
      dataIndex: "ticket",
      key: "ticket",
      render: (ticket: string) => <TextTableValue text={ticket || "-"} />,
    },
    {
      title: "Given By",
      dataIndex: "given_by",
      key: "given_by",
      render: (givenBy: string) => <TextTableValue text={givenBy || "-"} />,
    },
    {
      title: "Signal",
      dataIndex: "signal",
      key: "signal",
      render: (signal: string) =>
        signal ? (
          <Tag color={getSignalTagColor(signal)}>
            {signal
              .replace(/-/g, " ")
              .replace(/\b\w/g, (char) => char.toUpperCase())}
          </Tag>
        ) : (
          <Tag>–</Tag>
        ),
    },
    {
      title: "Date",
      dataIndex: "data_analytic_created",
      key: "data_analytic_created",
      render: (date: string) => (
        <TextTableValue
          text={date ? dayjs(date).format("MMM DD, YYYY") : "-"}
        />
      ),
    },
    {
      title: "Update",
      dataIndex: "data_analytic_updated",
      key: "data_analytic_updated",
      render: (date: string) => (
        <TextTableValue
          text={date ? dayjs(date).format("MMM DD, YYYY") : "-"}
        />
      ),
    },
    {
      title: "Result",
      dataIndex: "result",
      key: "result",
      render: (result: string) => <TextTableValue text={result || "-"} />,
    },
    {
      key: "actions",
      fixed: "right" as const,
      width: "90",
      render: (record: StockAnalysis) =>
        record.report_id ? (
          <Link to={PathGenerators.REPORT_DETAIL_ID(record.report_id)}>
            <TextTableValue color={Color.brand.secondary} text={"Report"} />
          </Link>
        ) : (
          "-"
        ),
    },
  ];

  const editActionColumn = {
    key: "actions-edit",
    fixed: "right" as const,
    width: "90",
    render: (record: StockAnalysis) => (
      <Flex gap={2} align="center">
        <Popconfirm
          title="Delete Stock Analysis"
          description="Are you sure you want to delete this stock analysis?"
          onConfirm={() => handleDeleteStockAnalysis(record.id)}
          okText="Yes"
          cancelText="No"
        >
          <TableActionButton
            icon={<TrashtIcon />}
            title="Delete"
            disabled={deleteStockAnalysisMutation.isPending}
          />
        </Popconfirm>
        <TableActionButton
          icon={<EditIcon />}
          title="Edit"
          onClick={() => handleEditClick(record)}
        />
      </Flex>
    ),
  };

  const columns = showDataMonipulationButtons
    ? [...baseColumns, editActionColumn]
    : baseColumns;

  if (error) {
    return <div>Error loading stock analyses: {error.message}</div>;
  }

  const tableData =
    (stockAnalysesResponse as GetStockAnalysesResponse)?.data?.map(
      (analysis: StockAnalysis) => ({
        ...analysis,
        key: analysis.id,
      })
    ) || [];

  return (
    <>
      <Table
        bordered
        scroll={{ x: 1600 }}
        columns={columns}
        dataSource={tableData}
        title={() => <StockAnalysesTableTitle />}
        loading={isLoading}
        pagination={{
          current: currentPage,
          pageSize: pageSize,
          total:
            (stockAnalysesResponse as GetStockAnalysesResponse)?.pagination
              ?.total || 0,
          showSizeChanger: true,
          showQuickJumper: true,
          showTotal: (total, range) =>
            `${range[0]}-${range[1]} of ${total} stock analyses`,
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

      <StockAnalyticsEditModal
        open={isModalOpen}
        onCancel={handleModalCancel}
        onSave={handleModalSave}
        analysis={selectedAnalysis}
      />
    </>
  );
}
