import { message } from "antd";
import { useState } from "react";
import { BriefCaseIcon } from "../../../assets/icons";
import { BaseModal } from "../../components/CustomAntdComponents/BaseModal";
import { Button } from "../../components/CustomAntdComponents/Button";
import { Input } from "../../components/CustomAntdComponents/Input";
import { usePortfoliosContext } from "./Portfolios.context";
import styles from "./CreateModal.module.css";

export const CreateModal: React.FC = () => {
  const [portfolioName, setPortfolioName] = useState<string>("");
  const {
    createPortfolio,
    isCreateModalOpen,
    closeCreateModal,
    isCreatingPortfolio,
  } = usePortfoliosContext();

  const resetForm = () => {
    setPortfolioName("");
  };

  const handleCreatePortfolio = async () => {
    const trimmedName = portfolioName.trim();
    if (!trimmedName) {
      message.warning("Please enter a portfolio name.");
      return;
    }

    try {
      await createPortfolio(trimmedName);
      closeCreateModal();
      resetForm();
    } catch (error) {
      console.error("Create portfolio failed:", error);
    }
  };

  const handleCancel = () => {
    closeCreateModal();
    resetForm();
  };

  return (
    <BaseModal
      open={isCreateModalOpen}
      onCancel={handleCancel}
      width={400}
      title="Create Portfolio"
      subtitle="Please enter a name for portfolio"
      icon={<BriefCaseIcon />}
      footer={
        <>
          <Button onClick={handleCancel} className={styles["upload-button"]}>
            Cancel
          </Button>
          <Button
            type="primary"
            onClick={handleCreatePortfolio}
            className={styles["create-button"]}
            disabled={!portfolioName.trim() || isCreatingPortfolio}
            loading={isCreatingPortfolio}
          >
            Create
          </Button>
        </>
      }
    >
      <div className={styles["modal-content-wrapper"]}>
        <div className={styles["form-field"]}>
          <label className={styles["field-label"]}>Portfolio name</label>
          <Input
            placeholder="Portfolio 1"
            value={portfolioName}
            onChange={(e) => setPortfolioName(e.target.value)}
            className={styles["portfolio-input"]}
          />
        </div>
      </div>
    </BaseModal>
  );
};
