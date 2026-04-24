import { useMemo, useState, useEffect } from "react";
import { App, Form, InputNumber } from "antd";
import { useNavigate } from "react-router-dom";
import { PlusOutlined } from "@ant-design/icons";
import { useQueryStates, parseAsInteger, parseAsString } from "nuqs";
import { BriefCaseIcon } from "../../../../../assets/icons";
import { useTopHalalStocks } from "../../../../../api/services/top-halal-stocks.hooks";
import type { TopHalalStockData } from "../../../../../api/services/top-halal-stocks.type";
import Table from "../../../../components/CustomAntdComponents/Table";
import { BaseModal } from "../../../../components/CustomAntdComponents/BaseModal";
import { TopHalalStockTableTitle } from "./TopHalalStockTableTitle";
import { baseColumns } from "./columns";
import type { ExtendedStockAnalysis } from "./utils";
import styles from "./TopHalalStockTable.module.css";
import { Button } from "../../../../components/CustomAntdComponents/Button";
import { Input } from "../../../../components/CustomAntdComponents/Input";
import { Select } from "../../../../components/CustomAntdComponents/Select";
import { CustomPagination } from "../../../../components/CustomPagination/CustomPagination";
import {
  useCreatePortfolioStock,
  usePortfolioFolders,
} from "../../../../../api/services/portfolio.hooks";
import { Paths } from "../../../../../router/paths";
import { useAuth } from "../../../../../api/auth/AuthProvider";
import { LockDisplay } from "../../../../components/LockDisplay/LockDisplay";
import { UpgradeLimitModal } from "../../../../components/UpgradeLimitModal";
import { is402Error } from "../../../../../api/utils/error.utils";
import { useShowUpgradeModal } from "../../../../../hooks/useShowUpgradeModal";

interface AddToPortfolioFormFields {
  portfolioId: string;
  quantity: number;
}

/** Rounds to 2 decimals; positive values that round to 0 become 0.01. */
const roundQuantityToHundredth = (value: number): number => {
  if (!Number.isFinite(value)) return value;
  const rounded = Math.round(value * 100) / 100;
  if (value > 0 && rounded === 0) return 0.01;
  return rounded;
};

const HALAL_STOCK_TABLE_PARAMS = {
  page: parseAsInteger.withDefault(1),
  pageSize: parseAsInteger.withDefault(10),
  sector: parseAsString.withDefault("all"),
} as const;

export default function TopHalalStockTable() {
  const { user } = useAuth();
  const { message } = App.useApp();
  const navigate = useNavigate();
  const { showUpgradeModal, isUpgradeModalOpen, closeUpgradeModal } =
    useShowUpgradeModal();

  const [tableParams, setTableParams] = useQueryStates(
    HALAL_STOCK_TABLE_PARAMS,
  );

  const currentPage = tableParams.page;
  const pageSize = tableParams.pageSize;
  const selectedSector =
    tableParams.sector === "all" ? undefined : tableParams.sector;

  const [selectedStock, setSelectedStock] =
    useState<ExtendedStockAnalysis | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [form] = Form.useForm<AddToPortfolioFormFields>();

  const { data: portfoliosData, isLoading: isPortfoliosLoading } =
    usePortfolioFolders(
      {
        page: 1,
        limit: 50,
      },
      {
        enabled: !!user,
      },
    );

  const {
    mutateAsync: createPortfolioStockMutation,
    isPending: isAddingStock,
  } = useCreatePortfolioStock();

  const portfolios = portfoliosData?.data ?? [];
  const hasPortfolios = portfolios.length > 0;

  const {
    data: topHalalStocksResponse,
    isLoading,
    error,
  } = useTopHalalStocks({
    limit: pageSize,
    page: currentPage,
    sector: selectedSector,
  });

  useEffect(() => {
    if (isModalOpen) {
      form.resetFields();
    }
  }, [isModalOpen, form]);

  const handleOpenModal = (record: ExtendedStockAnalysis) => {
    setSelectedStock(record);
    setIsModalOpen(true);
    form.resetFields();
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedStock(null);
    form.resetFields();
  };

  const handleAddStock = async () => {
    if (!selectedStock) return;

    try {
      const values = await form.validateFields();
      const { portfolioId, quantity } = values;
      const normalizedQuantity = roundQuantityToHundredth(quantity);

      const symbol = selectedStock.symbol || selectedStock.ticket || "";

      await createPortfolioStockMutation({
        folder_id: portfolioId,
        ticker: symbol.toUpperCase(),
        quantity: normalizedQuantity,
      });

      const portfolio = portfolios.find((p) => p.id === portfolioId);
      const portfolioName = portfolio?.name || "portfolio";

      message.success({
        content: (
          <span
            onClick={() => navigate(`/portfolios?portfolioId=${portfolioId}`)}
            style={{ cursor: "pointer", textDecoration: "underline" }}
          >
            Stock added to {portfolioName} successfully. Click to view.
          </span>
        ),
        duration: 5,
      });

      handleCloseModal();
    } catch (error) {
      if (error && typeof error === "object" && "errorFields" in error) {
        // Form validation errors are handled by Ant Design
        return;
      }
      if (is402Error(error)) {
        showUpgradeModal();
        return;
      }
      const errorMessage =
        error instanceof Error
          ? error.message
          : "Failed to add stock to portfolio.";
      message.error(errorMessage);
    }
  };

  const handleCreatePortfolio = () => {
    handleCloseModal();
    navigate(Paths.PORTFOLIOS);
  };

  const actionColumn = useMemo(() => {
    return {
      key: "actions",
      fixed: "right" as const,
      width: 60,
      render: (_: unknown, record: ExtendedStockAnalysis) => (
        <Button
          type="default"
          icon={<PlusOutlined />}
          onClick={() => handleOpenModal(record)}
        />
      ),
    };
  }, []);

  const columns = useMemo(
    () => (user ? [...baseColumns, actionColumn] : baseColumns),
    [actionColumn, user],
  );

  // Transform data
  const tableData: ExtendedStockAnalysis[] = useMemo(() => {
    if (!topHalalStocksResponse?.data) return [];

    return topHalalStocksResponse.data.map((item: TopHalalStockData) => {
      // Use top-level data first, fallback to financialData if available
      const companyProfile =
        item.companyProfile || item.financialData?.companyProfile;
      const gradeConsensus =
        item.gradeConsensus || item.financialData?.gradeConsensus;
      const priceTargetConsensus =
        item.priceTargetConsensus || item.financialData?.priceTargetConsensus;

      // Format change percentage - use top-level changePercentage
      const changePercentage =
        item.changePercentage !== undefined && item.changePercentage !== null
          ? item.changePercentage
          : 0;
      const formattedChange = `${
        changePercentage >= 0 ? "+" : ""
      }${changePercentage.toFixed(2)}%`;

      // Format target consensus
      const targetConsensusValue =
        priceTargetConsensus?.targetConsensus ??
        priceTargetConsensus?.targetMedian;
      const formattedTargetConsensus =
        targetConsensusValue !== undefined && targetConsensusValue !== null
          ? `$${targetConsensusValue.toFixed(2)}`
          : "";

      // Format ranking - use akinda_score
      const formattedRanking = `${item.akinda_score}/10`;

      return {
        key: item.symbol || "",
        symbol: item.symbol || "",
        ticket: item.symbol || "",
        logoURL: companyProfile?.logoURL,
        companyName: companyProfile?.companyName || "",
        company: companyProfile?.companyName || "",
        sector: companyProfile?.sector || "",
        country: companyProfile?.country || "",
        marketCap: companyProfile?.marketCap || "",
        market_cap: companyProfile?.marketCap || "",
        pe: companyProfile?.pe || "",
        price: companyProfile?.price || "",
        change: formattedChange,
        targetConsensus: formattedTargetConsensus,
        consensus: gradeConsensus?.consensus || "",
        grade: gradeConsensus?.consensus || "",
        ranking: formattedRanking,
        signal: gradeConsensus?.consensus || "",
        halal_status: item.halal_status || "",
      } as ExtendedStockAnalysis;
    });
  }, [topHalalStocksResponse?.data]);

  // Get pagination data from API response
  const pagination = topHalalStocksResponse?.pagination;
  const totalCount = pagination?.total || 0;

  if (error && is402Error(error)) {
    return <LockDisplay status={402} />;
  }

  if (error) {
    return <div>Error loading stock analyses: {error.message}</div>;
  }

  return (
    <>
      <TopHalalStockTableTitle
        selectedSector={selectedSector}
        onSectorChange={(sector) => {
          setTableParams({
            sector: sector === undefined || sector === "all" ? "all" : sector,
            page: 1,
          });
        }}
      />
      <Table
        bordered
        scroll={{ x: 800 }}
        columns={columns}
        dataSource={tableData}
        loading={isLoading}
        pagination={false}
      />

      <CustomPagination
        current={currentPage}
        total={totalCount}
        onChange={(page) => {
          setTableParams({ page });
        }}
      />

      {user && (
        <BaseModal
          open={isModalOpen}
          onCancel={handleCloseModal}
          width={400}
          title="Add to Portfolio"
          subtitle={
            selectedStock
              ? `Add ${(
                  selectedStock.symbol ||
                  selectedStock.ticket ||
                  ""
                ).toUpperCase()} to your portfolio`
              : "Add stock to your portfolio"
          }
          icon={<BriefCaseIcon />}
          footer={
            <>
              <Button
                onClick={handleCloseModal}
                className={styles["cancel-button"]}
              >
                Cancel
              </Button>
              {hasPortfolios ? (
                <Button
                  type="primary"
                  className={styles["done-button"]}
                  onClick={handleAddStock}
                  disabled={isAddingStock}
                  loading={isAddingStock}
                >
                  Done
                </Button>
              ) : (
                <Button
                  type="primary"
                  onClick={handleCreatePortfolio}
                  className={styles["done-button"]}
                  icon={<PlusOutlined />}
                  disabled={isPortfoliosLoading}
                >
                  Create Portfolio
                </Button>
              )}
            </>
          }
        >
          <div className={styles["modal-content-wrapper"]}>
            {selectedStock && (
              <Form
                form={form}
                layout="vertical"
                className={styles["add-watchlist-form"]}
                initialValues={{ portfolioId: undefined, quantity: undefined }}
              >
                <Form.Item
                  label="Symbol"
                  name="symbol"
                  initialValue={(
                    selectedStock.symbol ||
                    selectedStock.ticket ||
                    ""
                  ).toUpperCase()}
                >
                  <Input
                    value={(
                      selectedStock.symbol ||
                      selectedStock.ticket ||
                      ""
                    ).toUpperCase()}
                    disabled
                  />
                </Form.Item>

                {hasPortfolios ? (
                  <>
                    <Form.Item
                      label="Portfolio"
                      name="portfolioId"
                      rules={[
                        { required: true, message: "Portfolio is required" },
                      ]}
                    >
                      <Select
                        placeholder="Select portfolio"
                        loading={isPortfoliosLoading}
                        notFoundContent={
                          isPortfoliosLoading
                            ? "Loading portfolios..."
                            : "No portfolios found"
                        }
                        getPopupContainer={(triggerNode) =>
                          triggerNode.parentElement || document.body
                        }
                      >
                        {portfolios.map((portfolio) => (
                          <Select.Option
                            key={portfolio.id}
                            value={portfolio.id}
                          >
                            {portfolio.name}
                          </Select.Option>
                        ))}
                      </Select>
                    </Form.Item>

                    <Form.Item
                      label="Quantity"
                      name="quantity"
                      rules={[
                        { required: true, message: "Quantity is required" },
                        {
                          type: "number",
                          min: 0.01,
                          message: "Quantity must be at least 0.01",
                          transform: (value) =>
                            value === "" ? undefined : value,
                        },
                      ]}
                    >
                      <InputNumber
                        placeholder="Enter quantity"
                        style={{ width: "100%" }}
                        min={0.01}
                        step={0.01}
                        precision={2}
                        size="large"
                        controls
                        onBlur={() => {
                          const current = form.getFieldValue("quantity");
                          if (
                            current === null ||
                            current === undefined ||
                            current === ""
                          ) {
                            return;
                          }
                          const n =
                            typeof current === "number"
                              ? current
                              : Number(current);
                          if (Number.isNaN(n)) return;
                          const rounded = roundQuantityToHundredth(n);
                          if (rounded !== n) {
                            form.setFieldValue("quantity", rounded);
                          }
                        }}
                      />
                    </Form.Item>
                  </>
                ) : (
                  <div className={styles["no-portfolios-message"]}>
                    <p>You don't have any portfolios yet.</p>
                    <p>Create a portfolio to add stocks to your watchlist.</p>
                  </div>
                )}
              </Form>
            )}
          </div>
        </BaseModal>
      )}

      <UpgradeLimitModal
        open={isUpgradeModalOpen}
        onClose={closeUpgradeModal}
      />
    </>
  );
}
