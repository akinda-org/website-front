import { useMemo, useState, useEffect } from "react";
import { App, Form, InputNumber } from "antd";
import { useNavigate } from "react-router-dom";
import { PlusOutlined } from "@ant-design/icons";
import { useTranslation } from "react-i18next";
import { BriefCaseIcon } from "../../../../../assets/icons";
import { useTopHalalStocks } from "../../../../../api/services/top-halal-stocks.hooks";
import type { TopHalalStockData } from "../../../../../api/services/top-halal-stocks.type";
import Table from "../../../../components/CustomAntdComponents/Table";
import { BaseModal } from "../../../../components/CustomAntdComponents/BaseModal";
import { TopHalalStockTableTitle } from "./TopHalalStockTableTitle";
import { getBaseColumns } from "./columns";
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

export default function TopHalalStockTable() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const { message } = App.useApp();
  const navigate = useNavigate();
  const { showUpgradeModal, isUpgradeModalOpen, closeUpgradeModal } =
    useShowUpgradeModal();
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [selectedSector, setSelectedSector] = useState<string | undefined>(
    undefined,
  );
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

  useEffect(() => {
    setCurrentPage(1);
  }, [selectedSector]);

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

      const symbol = selectedStock.symbol || selectedStock.ticket || "";

      await createPortfolioStockMutation({
        folder_id: portfolioId,
        ticker: symbol.toUpperCase(),
        quantity,
      });

      const portfolio = portfolios.find((p) => p.id === portfolioId);
      const portfolioName =
        portfolio?.name || t("pages.topHalal.portfolio", { defaultValue: "portfolio" });

      message.success({
        content: (
          <span
            onClick={() => navigate(`/portfolios?portfolioId=${portfolioId}`)}
            style={{ cursor: "pointer", textDecoration: "underline" }}
          >
            {t("pages.topHalal.addSuccess", { portfolio: portfolioName })}
          </span>
        ),
        duration: 5,
      });

      handleCloseModal();
    } catch (err) {
      if (err && typeof err === "object" && "errorFields" in err) {
        return;
      }
      if (is402Error(err)) {
        showUpgradeModal();
        return;
      }
      const errorMessage =
        err instanceof Error ? err.message : t("pages.topHalal.addError");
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

  const localizedBaseColumns = useMemo(() => getBaseColumns(t), [t]);
  const columns = useMemo(
    () => (user ? [...localizedBaseColumns, actionColumn] : localizedBaseColumns),
    [actionColumn, localizedBaseColumns, user],
  );

  const tableData: ExtendedStockAnalysis[] = useMemo(() => {
    if (!topHalalStocksResponse?.data) return [];

    return topHalalStocksResponse.data.map((item: TopHalalStockData) => {
      const companyProfile =
        item.companyProfile || item.financialData?.companyProfile;
      const gradeConsensus =
        item.gradeConsensus || item.financialData?.gradeConsensus;
      const priceTargetConsensus =
        item.priceTargetConsensus || item.financialData?.priceTargetConsensus;

      const changePercentage =
        item.changePercentage !== undefined && item.changePercentage !== null
          ? item.changePercentage
          : 0;
      const formattedChange = `${
        changePercentage >= 0 ? "+" : ""
      }${changePercentage.toFixed(2)}%`;

      const targetConsensusValue =
        priceTargetConsensus?.targetConsensus ??
        priceTargetConsensus?.targetMedian;
      const formattedTargetConsensus =
        targetConsensusValue !== undefined && targetConsensusValue !== null
          ? `$${targetConsensusValue.toFixed(2)}`
          : "";

      const formattedRanking = `${item.akinda_score}/10`;

      return {
        key: item.symbol || "",
        symbol: item.symbol || "",
        ticket: item.symbol || "",
        logoURL: companyProfile.logoURL,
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

  const pagination = topHalalStocksResponse?.pagination;
  const totalCount = pagination?.total || 0;

  if (error && is402Error(error)) {
    return <LockDisplay status={402} />;
  }

  if (error) {
    return <div>{t("pages.topHalal.errorLoading", { message: error.message })}</div>;
  }

  return (
    <>
      <TopHalalStockTableTitle
        selectedSector={selectedSector}
        onSectorChange={(sector) => {
          setSelectedSector(sector);
          setCurrentPage(1);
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
        pageSize={pageSize}
        total={totalCount}
        onChange={(page) => {
          setCurrentPage(page);
        }}
        onPageSizeChange={(nextPageSize) => {
          setPageSize(nextPageSize);
          setCurrentPage(1);
        }}
      />

      {user && (
        <BaseModal
          open={isModalOpen}
          onCancel={handleCloseModal}
          width={400}
          title={t("pages.topHalal.addToPortfolio")}
          subtitle={
            selectedStock
              ? t("pages.topHalal.addToPortfolioWithSymbol", {
                  symbol: (
                    selectedStock.symbol ||
                    selectedStock.ticket ||
                    ""
                  ).toUpperCase(),
                })
              : t("pages.topHalal.addToPortfolioSubtitle")
          }
          icon={<BriefCaseIcon />}
          footer={
            <>
              <Button
                onClick={handleCloseModal}
                className={styles["cancel-button"]}
              >
                {t("pages.topHalal.cancel")}
              </Button>
              {hasPortfolios ? (
                <Button
                  type="primary"
                  className={styles["done-button"]}
                  onClick={handleAddStock}
                  disabled={isAddingStock}
                  loading={isAddingStock}
                >
                  {t("pages.topHalal.done")}
                </Button>
              ) : (
                <Button
                  type="primary"
                  onClick={handleCreatePortfolio}
                  className={styles["done-button"]}
                  icon={<PlusOutlined />}
                  disabled={isPortfoliosLoading}
                >
                  {t("pages.topHalal.createPortfolio")}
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
                  label={t("pages.topHalal.symbol")}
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
                      label={t("pages.topHalal.portfolio")}
                      name="portfolioId"
                      rules={[
                        {
                          required: true,
                          message: t("pages.topHalal.portfolioRequired"),
                        },
                      ]}
                    >
                      <Select
                        placeholder={t("pages.topHalal.selectPortfolio")}
                        loading={isPortfoliosLoading}
                        notFoundContent={
                          isPortfoliosLoading
                            ? t("pages.topHalal.loadingPortfolios")
                            : t("pages.topHalal.noPortfoliosFound")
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
                      label={t("pages.topHalal.quantity")}
                      name="quantity"
                      rules={[
                        {
                          required: true,
                          message: t("pages.topHalal.quantityRequired"),
                        },
                        {
                          type: "number",
                          min: 1,
                          message: t("pages.topHalal.quantityMin"),
                          transform: (value) =>
                            value === "" ? undefined : value,
                        },
                      ]}
                    >
                      <InputNumber
                        placeholder={t("pages.topHalal.enterQuantity")}
                        style={{ width: "100%" }}
                        min={1}
                        size="large"
                        controls
                      />
                    </Form.Item>
                  </>
                ) : (
                  <div className={styles["no-portfolios-message"]}>
                    <p>{t("pages.topHalal.noPortfoliosYet")}</p>
                    <p>{t("pages.topHalal.createPortfolioHint")}</p>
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

