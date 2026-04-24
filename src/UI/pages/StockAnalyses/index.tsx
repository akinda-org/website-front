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
import { useTranslation } from "react-i18next";

export default function StockAnalyses() {
  const { t } = useTranslation();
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
      message.success(t("pages.stockAnalyses.deleteSuccess"));
    } catch (error) {
      message.error(t("pages.stockAnalyses.deleteError"));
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
      title: t("pages.stockAnalyses.columns.company"),
      dataIndex: "company",
      key: "company",
      width: 200,
      // Прикрепи url как линк на company колонку
      render: (_company: string, record: StockAnalysis) => {
        // record.url -- предполагается, что поле называется url
        const companyTitle = record.company;

        return (
          <div
            title={companyTitle}
            style={{
              color: "var(--app-text-heading)",
              fontWeight: 500,
            }}
          >
            {companyTitle}
          </div>
        );
      },
    },
    {
      title: t("pages.stockAnalyses.columns.sector"),
      dataIndex: "sector",
      key: "sector",
      width: 130,
      render: (sector: string) => <TextTableValue text={sector || "-"} />,
    },
    {
      title: t("pages.stockAnalyses.columns.ticker"),
      dataIndex: "ticket",
      key: "ticket",
      width: 100,
      render: (ticket: string) => (
        <Link to={`/symbol/${ticket}`}>
          <div style={{ color: "var(--app-brand-muted)" }}>{ticket || "-"}</div>
        </Link>
      ),
    },
    {
      title: t("pages.stockAnalyses.columns.givenBy"),
      dataIndex: "given_by",
      key: "given_by",
      width: 150,
      render: (givenBy: string) => <TextTableValue text={givenBy || "-"} />,
    },
    {
      title: t("pages.stockAnalyses.columns.signal"),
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
      title: t("pages.stockAnalyses.columns.date"),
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
      title: t("pages.stockAnalyses.columns.update"),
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
      title: t("pages.stockAnalyses.columns.date"),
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
      title: t("pages.stockAnalyses.columns.result"),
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
          tagColor = "success";
        } else if (normalizedResult === "stoploss") {
          tagColor = "error";
        } else {
          tagColor = "warning";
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
            <TextTableValue
              color="var(--app-brand-muted)"
              text={t("pages.stockAnalyses.report")}
            />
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
          title={t("pages.stockAnalyses.deleteTitle")}
          description={t("pages.stockAnalyses.deleteDescription")}
          onConfirm={() => handleDeleteStockAnalysis(record.id)}
          okText={t("pages.stockAnalyses.yes")}
          cancelText={t("pages.stockAnalyses.no")}
        >
          <TableActionButton
            icon={<TrashtIcon />}
            title={t("pages.stockAnalyses.delete")}
            disabled={deleteStockAnalysisMutation.isPending}
          />
        </Popconfirm>
        <TableActionButton
          icon={<EditIcon />}
          title={t("pages.stockAnalyses.edit")}
          onClick={() => handleEditClick(record)}
        />
      </Flex>
    ),
  };

  const columns = showDataMonipulationButtons
    ? [...baseColumns, editActionColumn]
    : baseColumns;

  if (error && !is402Error(error)) {
    return (
      <div style={{ color: "var(--app-text)" }}>
        {t("pages.stockAnalyses.errorLoading", { message: error.message })}
      </div>
    );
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
            t("pages.stockAnalyses.paginationSummary", { from: range[0], to: range[1], total }),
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


