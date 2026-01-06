import { PageTitle } from "../../components/PageTitle/PageTitle";
import { LinkIcon, TrendDownIcon, TrendUpIcon } from "../../../assets/icons";
import { Button } from "../../components/CustomAntdComponents/Button";
import { DeleteOutlined, EditOutlined, PlusOutlined } from "@ant-design/icons";
import { useState } from "react";
import { usePortfoliosContext } from "./Portfolios.context";
import styles from "./TopBlockPortfolios.module.css";
import { AddSymbolModal } from "./AddSymbolModal";
import { PortfolioSelect } from "./components/PortfolioSelect";
import { CreateModal } from "./CreateModal";
import { DeletePortfolioModal } from "./DeletePortfolioModal";
import { SharePortfolioModal } from "./SharePortfolioModal";
import { Flex } from "antd";
import type { PortfolioAnalyticsResponse } from "../../../api/services/portfolio.type";

export const TopBlockPortfolios = ({
  analyticsResponse,
}: {
  analyticsResponse?: PortfolioAnalyticsResponse;
}) => {
  const [isAddSymbolModalOpen, setIsAddSymbolModalOpen] = useState(false);
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
  const {
    openCreateModal,
    openUpdateModal,
    openDeleteModal,
    currentPortfolio,
  } = usePortfoliosContext();

  const hasCurrentPortfolio = Boolean(currentPortfolio);
  const currentPortfolioName = currentPortfolio?.name ?? "Portfolio Overview";
  const sumWallet = analyticsResponse?.data.sum_wallet ?? 0;
  const isNegative = sumWallet < 0;
  const isZero = sumWallet === 0;
  const totalPortfolioValue =
    analyticsResponse?.data.total_portfolio_value?.toFixed(2) ?? "0.00";
  const absSumWallet = Math.abs(sumWallet).toFixed(2);
  const changePercentage =
    analyticsResponse?.data.change_percentage?.toFixed(2) ?? "0.00";

  const trendDescription = isZero
    ? `${totalPortfolioValue} 0 (${changePercentage}%)`
    : isNegative
    ? `${totalPortfolioValue} - ${absSumWallet} (${changePercentage}%)`
    : `${totalPortfolioValue} + ${absSumWallet} (${changePercentage}%)`;

  return (
    <div className={styles.container}>
      <div className={styles.leftSection}>
        <Flex wrap gap={12}>
          <div>
            <PageTitle withoutMb>{currentPortfolioName}</PageTitle>
            {
              <div className={styles.gainInfo}>
                <div
                  className={styles.trendInfo}
                  style={{ color: isNegative ? "#F04438" : undefined }}
                >
                  {isNegative ? (
                    <TrendDownIcon />
                  ) : isZero ? null : (
                    <TrendUpIcon />
                  )}
                  {trendDescription}
                </div>
              </div>
            }
          </div>
          <Flex gap={12}>
            <Button
              icon={<EditOutlined />}
              onClick={() =>
                currentPortfolio && openUpdateModal(currentPortfolio)
              }
              size="large"
              disabled={!hasCurrentPortfolio}
            />
            <Button
              icon={<DeleteOutlined />}
              onClick={() =>
                currentPortfolio && openDeleteModal(currentPortfolio)
              }
              size="large"
              danger
              disabled={!hasCurrentPortfolio}
            />
          </Flex>
        </Flex>
      </div>
      <CreateModal />
      <DeletePortfolioModal />
      <div className={styles.rightSection}>
        <PortfolioSelect className={styles.select} size="large" />
        <Button icon={<PlusOutlined />} onClick={openCreateModal} size="large">
          Create Portfolio
        </Button>

        <Button
          icon={<LinkIcon />}
          size="large"
          onClick={() => setIsShareModalOpen(true)}
        >
          Share portfolio
        </Button>
        <Button
          icon={<PlusOutlined />}
          size="large"
          type="primary"
          onClick={() => setIsAddSymbolModalOpen(true)}
          disabled={!hasCurrentPortfolio}
        >
          Add Symbol
        </Button>
      </div>
      <AddSymbolModal
        isAddSymbolModalOpen={isAddSymbolModalOpen}
        setIsAddSymbolModalOpen={setIsAddSymbolModalOpen}
      />
      <SharePortfolioModal
        open={isShareModalOpen}
        onCancel={() => setIsShareModalOpen(false)}
      />
    </div>
  );
};
