import { PlusOutlined } from "@ant-design/icons";
import React from "react";
import { BriefCaseIcon } from "../../../../../assets/icons";
import { Button } from "../../../../components/CustomAntdComponents/Button";
import { usePortfoliosContext } from "../../Portfolios.context";
import styles from "./EmptyPortfolioState.module.css";

export const EmptyPortfolioState: React.FC = () => {
  const { openCreateModal } = usePortfoliosContext();

  return (
    <div className={styles.container}>
      <div className={styles.iconWrapper}>
        <BriefCaseIcon />
      </div>
      <h2 className={styles.title}>Create Your First Portfolio</h2>
      <p className={styles.description}>
        Organize your halal investments in dedicated folders to track
        performance, rebalance, and collaborate with your team.
      </p>
      <Button
        type="primary"
        icon={<PlusOutlined />}
        size="large"
        onClick={openCreateModal}
      >
        Create Portfolio
      </Button>
    </div>
  );
};

