import { message } from "antd";
import { useState } from "react";
import { useCreatePortfolioFolder } from "../../../api/services/portfolio.hooks";
import type { PortfolioFolder } from "../../../api/services/portfolio.type";
import { BriefCaseIcon } from "../../../assets/icons";
import { BaseModal } from "../../components/CustomAntdComponents/BaseModal";
import { Button } from "../../components/CustomAntdComponents/Button";
import { Input } from "../../components/CustomAntdComponents/Input";
import styles from "./CreateModal.module.css";

interface CreateModalProps {
  isCreateModalOpen: boolean;
  setIsCreateModalOpen: (isOpen: boolean) => void;
  onPortfolioCreated?: (portfolio: PortfolioFolder) => void;
}

export const CreateModal = ({
  isCreateModalOpen,
  setIsCreateModalOpen,
  onPortfolioCreated,
}: CreateModalProps) => {
  const [portfolioName, setPortfolioName] = useState<string>("");
  const { mutateAsync: createPortfolio, isPending } =
    useCreatePortfolioFolder();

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
      const response = await createPortfolio({ name: trimmedName });

      if (response?.data) {
        message.success("Portfolio created successfully.");
        onPortfolioCreated?.(response.data);
      } else {
        message.success("Portfolio created.");
      }

      setIsCreateModalOpen(false);
      resetForm();
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "Failed to create portfolio.";
      message.error(errorMessage);
    }
  };

  const handleCancel = () => {
    setIsCreateModalOpen(false);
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
            disabled={!portfolioName.trim() || isPending}
            loading={isPending}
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
