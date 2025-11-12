import { PageTitle } from "../../components/PageTitle/PageTitle";
import { TrendUpIcon } from "../../../assets/icons";
import { Button } from "../../components/CustomAntdComponents/Button";
import { PlusOutlined, ShareAltOutlined } from "@ant-design/icons";
import { useState } from "react";
import { usePortfoliosContext } from "./Portfolios.context";
import styles from "./TopBlockPortfolios.module.css";
import { AddSymbolModal } from "./AddSymbolModal";
import { PortfolioSelect } from "./components/PortfolioSelect";
import { CreateModal } from "./CreateModal";

export const TopBlockPortfolios = () => {
  const [isAddSymbolModalOpen, setIsAddSymbolModalOpen] = useState(false);
  const { openCreateModal } = usePortfoliosContext();

  return (
    <div className={styles.container}>
      <div className={styles.leftSection}>
        <PageTitle withoutMb>My Portfolio</PageTitle>
        <div className={styles.gainInfo}>
          <div className={styles.trendInfo}>
            <TrendUpIcon />
            $10.500️ +500.10 (5.01%)
          </div>
        </div>
      </div>
      <CreateModal />
      <div className={styles.rightSection}>
        <PortfolioSelect className={styles.select} size="large" />
        <Button icon={<PlusOutlined />} onClick={openCreateModal} size="large">
          Create Portfolio
        </Button>
        <Button icon={<ShareAltOutlined />} size="large">
          Share portfolio
        </Button>
        <Button
          icon={<PlusOutlined />}
          size="large"
          type="primary"
          onClick={() => setIsAddSymbolModalOpen(true)}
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
