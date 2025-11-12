import { PageTitle } from "../../components/PageTitle/PageTitle";
import { TrendUpIcon } from "../../../assets/icons";
import { Button } from "../../components/CustomAntdComponents/Button";
import { PlusOutlined, ShareAltOutlined } from "@ant-design/icons";
import { useState } from "react";
import styles from "./TopBlockPortfolios.module.css";
import { AddSymbolModal } from "./AddSymbolModal";
import { PortfolioSelect } from "./components/PortfolioSelect";
import { CreateModal } from "./CreateModal";

export const TopBlockPortfolios = () => {
  const [selectedPortfolioId, setSelectedPortfolioId] = useState<string>("2");
  const [isAddSymbolModalOpen, setIsAddSymbolModalOpen] = useState(false);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState<boolean>(false);

  const handleCreateModalClose = () => {
    setIsCreateModalOpen(false);
  };
  const handleCreateModalOpen = () => {
    setIsCreateModalOpen(true);
  };
  const handlePortfolioChange = (value: string) => {
    setSelectedPortfolioId(value);
  };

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
      <CreateModal
        isCreateModalOpen={isCreateModalOpen}
        setIsCreateModalOpen={handleCreateModalClose}
      />
      <div className={styles.rightSection}>
        <PortfolioSelect
          className={styles.select}
          size="large"
          value={selectedPortfolioId}
          onChange={handlePortfolioChange}
        />
        <Button
          icon={<PlusOutlined />}
          onClick={handleCreateModalOpen}
          size="large"
        >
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
