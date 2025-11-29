import { PlusOutlined } from "@ant-design/icons";
import React from "react";
import { Button } from "../../../../components/CustomAntdComponents/Button";
import { CreateModal } from "../../CreateModal";
import { usePortfoliosContext } from "../../Portfolios.context";
import styles from "./EmptyPortfolioState.module.css";

export const EmptyPortfolioState: React.FC = () => {
  const { openCreateModal } = usePortfoliosContext();

  const handleCreatePortfolio = () => {
    openCreateModal();
  };

  return (
    <>
      <div className={styles.container}>
        <img
          className={styles.pattern}
          src="/Background_pattern_decorative.png"
          alt="bg pattern"
        />
        <div className={styles.content}>
          <div className={styles.iconWrapper}>
            <img src="/folder.svg" />
          </div>
          <h2 className={styles.title}>You haven't created a portfolio yet.</h2>
          <p className={styles.description}>
            As soon as you create your portfolio, it’ll appear here.
          </p>
          <Button
            type="primary"
            icon={<PlusOutlined />}
            size="large"
            onClick={handleCreatePortfolio}
          >
            Create New Portfolio
          </Button>
        </div>
      </div>
      <CreateModal />
    </>
  );
};
