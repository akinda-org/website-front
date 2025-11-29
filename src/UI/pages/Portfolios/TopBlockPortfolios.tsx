import { PageTitle } from "../../components/PageTitle/PageTitle";
import { LinkIcon, TrendUpIcon } from "../../../assets/icons";
import { Button } from "../../components/CustomAntdComponents/Button";
import {
  DeleteOutlined,
  EditOutlined,
  PlusOutlined,
  ShareAltOutlined,
} from "@ant-design/icons";
import { useState } from "react";
import { usePortfoliosContext } from "./Portfolios.context";
import styles from "./TopBlockPortfolios.module.css";
import { AddSymbolModal } from "./AddSymbolModal";
import { PortfolioSelect } from "./components/PortfolioSelect";
import { CreateModal } from "./CreateModal";
import { DeletePortfolioModal } from "./DeletePortfolioModal";
import { Flex } from "antd";

export const TopBlockPortfolios = () => {
  const [isAddSymbolModalOpen, setIsAddSymbolModalOpen] = useState(false);
  const {
    openCreateModal,
    openUpdateModal,
    openDeleteModal,
    currentPortfolio,
  } = usePortfoliosContext();

  const hasCurrentPortfolio = Boolean(currentPortfolio);
  const currentPortfolioName = currentPortfolio?.name ?? "Portfolio Overview";
  const trendDescription = hasCurrentPortfolio
    ? "Monitor performance and allocations in this portfolio."
    : "No portfolio selected yet. Create one to get started.";

  return (
    <div className={styles.container}>
      <div className={styles.leftSection}>
        <Flex wrap gap={12}>
          <div>
            <PageTitle withoutMb>{currentPortfolioName}</PageTitle>
            <div className={styles.gainInfo}>
              <div className={styles.trendInfo}>
                <TrendUpIcon />
                {trendDescription}
              </div>
            </div>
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

        <Button icon={<LinkIcon />} size="large">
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
    </div>
  );
};
