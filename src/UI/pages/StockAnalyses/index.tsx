import { App, Flex, Popconfirm } from "antd";
import type { ColumnType } from "antd/es/table";
import dayjs from "dayjs";
import { useQueryState } from "nuqs";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../../api/auth/hooks";
import {
  useDeleteStockAnalysis,
  useStockAnalyses,
} from "../../../api/services/stock-analysis.hooks";
import type {
  GetStockAnalysesResponse,
  StockAnalysis,
} from "../../../api/services/stock-analysis.type";
import { useStockCategories } from "../../../api/services/stock-category.hooks";
import { is402Error } from "../../../api/utils/error.utils";
import { Color } from "../../../assets/colors";
import { EditIcon, TrashtIcon } from "../../../assets/icons";
import { PathGenerators } from "../../../router/paths";
import Table from "../../components/CustomAntdComponents/Table";
import { LockDisplay } from "../../components/LockDisplay/LockDisplay";
import { TableActionButton } from "../../components/TableValues/TableActionButton/TableActionButton";
import { TextTableValue } from "../../components/TableValues/TextTableValue/TextTableValue";
import { Tag } from "../../components/Tag/Tag";
import {
  getSignalTagColor,
  showDataMonipulationButtonsByRole,
} from "../TopHalalStock/components/TopHalalStockInfo/components/Ownership/utils";
import { StockAnalyticsEditModal } from "./components/StockAnalyticsEditModal/StockAnalyticsEditModal";
import { StockAnalysesTableTitle } from "./StockAnalysesTableTitle";

export default function StockAnalyses() {
  const { message } = App.useApp();
  const { user } = useAuth();
  const userRole = user?.role?.name;

  const showDataMonipulationButtons = showDataMonipulationButtonsByRole(
    userRole || "",
  );

  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedAnalysis, setSelectedAnalysis] =
    useState<StockAnalysis | null>(null);

  const [selectedCategory, setSelectedCategory] = useQueryState("category", {
    defaultValue: "all",
  });

  const [hasAutoSwitchedToBigStocks, setHasAutoSwitchedToBigStocks] =
    useState(false);

  const {
    data: categoriesResponse,
    isLoading: isCategoriesLoading,
  } = useStockCategories();

  const bigStocksId =
    categoriesResponse?.data.find((c) => c.name === "Big Stocks")?.id ??
    categoriesResponse?.data?.[0]?.id;

  useEffect(() => {
    // After categories are fetched, default to "Big Stocks" instead of "all".
    if (isCategoriesLoading) return;
    if (!bigStocksId) return;
    if (hasAutoSwitchedToBigStocks) return;
    if (selectedCategory === "all") {
      setHasAutoSwitchedToBigStocks(true);
      setSelectedCategory(bigStocksId);
    }
  }, [
    bigStocksId,
    hasAutoSwitchedToBigStocks,
    isCategoriesLoading,
    selectedCategory,
    setSelectedCategory,
  ]);

  const {
    data: stockAnalysesResponse,
    isLoading,
    error,
  } = useStockAnalyses(
    {
      page: currentPage,
      limit: pageSize,
      category_id: selectedCategory === "all" ? undefined : selectedCategory,
      from_stock_list_page: true,
    },
    {
      // Avoid initial request with "all" when "Big Stocks" is available.
      enabled:
        !!user &&
        !isCategoriesLoading &&
        (selectedCategory !== "all" ||
          hasAutoSwitchedToBigStocks ||
          !bigStocksId),
    },
  );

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

  const baseColumns: ColumnType<StockAnalysis>[] = [
    {
      title: "Company",
      dataIndex: "company",
      key: "company",
      width: 200,
      // Прикрепи url как линк на company колонку
      render: (_company: string, record: StockAnalysis) => {
        // record.url -- предполагается, что поле называется url
        const companyTitle = record.company;

        return <div title={companyTitle}>{companyTitle}</div>;
      },
    },
    {
      title: "Sector",
      dataIndex: "sector",
      key: "sector",
      width: 130,
      render: (sector: string) => <TextTableValue text={sector || "-"} />,
    },
    {
      title: "Ticker",
      dataIndex: "ticket",
      key: "ticket",
      width: 100,
      render: (ticket: string) => (
        <Link to={`/symbol/${ticket}`}>
          <div style={{ color: "#7F56D9" }}>{ticket || "-"}</div>
        </Link>
      ),
    },
    {
      title: "Given By",
      dataIndex: "given_by",
      key: "given_by",
      width: 150,
      render: (givenBy: string) => <TextTableValue text={givenBy || "-"} />,
    },
    {
      title: "Signal",
      dataIndex: "signal",
      key: "signal",
      width: 100,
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
      width: 140,
      render: (date: string) => (
        <TextTableValue
          text={date ? dayjs(date).format("MMM DD, YYYY") : "-"}
        />
      ),
    },
    {
      title: "Update",
      dataIndex: "updated_result",
      key: "updated_result",
      width: 100,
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
      dataIndex: "data_analytic_updated",
      key: "data_analytic_updated",
      width: 150,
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
      width: 100,
      render: (result: string) => {
        if (!result) {
          return <Tag>–</Tag>;
        }

        const normalizedResult = result.toLowerCase().trim();
        let tagColor: string | undefined;

        if (
          normalizedResult === "take 1" ||
          normalizedResult === "take 2" ||
          normalizedResult === "take 3"
        ) {
          tagColor = "green";
        } else if (normalizedResult === "stoploss") {
          tagColor = "red";
        }

        return (
          <Tag color={tagColor}>
            {result
              .replace(/-/g, " ")
              .replace(/\b\w/g, (char) => char.toUpperCase())}
          </Tag>
        );
      },
    },
    {
      key: "report",
      width: 99,
      fixed: "right",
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

  const editActionColumn: ColumnType<StockAnalysis> = {
    key: "actions-edit",
    fixed: "right",
    width: 100,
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

  if (error && !is402Error(error)) {
    return <div>Error loading stock analyses: {error.message}</div>;
  }

  const tableData =
    (stockAnalysesResponse as GetStockAnalysesResponse)?.data?.map(
      (analysis: StockAnalysis) => ({
        ...analysis,
        key: analysis.id,
      }),
    ) || [];

  if (!user) {
    return <LockDisplay />;
  }

  return (
    <>
      <Table
        bordered
        scroll={{ x: 800 }}
        columns={columns}
        dataSource={error && is402Error(error) ? [] : tableData}
        locale={{
          emptyText:
            error && is402Error(error) ? (
              <LockDisplay status={402} height="400px" />
            ) : undefined,
        }}
        title={() => (
          <StockAnalysesTableTitle
            last_updated={stockAnalysesResponse?.last_updated || ""}
          />
        )}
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
