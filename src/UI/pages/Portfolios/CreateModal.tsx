import { message } from "antd";
import { useEffect, useMemo, useState } from "react";
import { BigFolderIcon } from "../../../assets/icons";
import { BaseModal } from "../../components/CustomAntdComponents/BaseModal";
import { Button } from "../../components/CustomAntdComponents/Button";
import { Input } from "../../components/CustomAntdComponents/Input";
import styles from "./CreateModal.module.css";
import { usePortfoliosContext } from "./Portfolios.context";

export const CreateModal: React.FC = () => {
  const [portfolioName, setPortfolioName] = useState<string>("");
  const {
    createPortfolio,
    updatePortfolio,
    isCreateModalOpen,
    closeCreateModal,
    isCreatingPortfolio,
    isUpdatingPortfolio,
    modalMode,
    editingPortfolio,
  } = usePortfoliosContext();

  const isEditMode = modalMode === "edit";
  const isSubmitting = isEditMode ? isUpdatingPortfolio : isCreatingPortfolio;

  useEffect(() => {
    if (isCreateModalOpen) {
      if (isEditMode && editingPortfolio) {
        setPortfolioName(editingPortfolio.name);
      } else {
        setPortfolioName("");
      }
    }
  }, [isCreateModalOpen, isEditMode, editingPortfolio]);

  const modalTitle = useMemo(
    () => (isEditMode ? "Update Portfolio" : "Create Portfolio"),
    [isEditMode]
  );

  const modalSubtitle = useMemo(
    () =>
      isEditMode
        ? "Rename the selected portfolio folder"
        : "Please enter a name for portfolio",
    [isEditMode]
  );

  const submitButtonLabel = isEditMode ? "Update" : "Create";

  const resetForm = () => {
    setPortfolioName("");
  };

  const handleSubmit = async () => {
    const trimmedName = portfolioName.trim();
    if (!trimmedName) {
      message.warning("Please enter a portfolio name.");
      return;
    }

    try {
      if (isEditMode && editingPortfolio) {
        await updatePortfolio(editingPortfolio.id, trimmedName);
      } else {
        await createPortfolio(trimmedName);
      }
      closeCreateModal();
      resetForm();
    } catch (error) {
      console.error("Saving portfolio failed:", error);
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
      title={modalTitle}
      subtitle={modalSubtitle}
      icon={<BigFolderIcon />}
      iconWithBorder={false}
      footer={
        <>
          <Button onClick={handleCancel} className={styles["upload-button"]}>
            Cancel
          </Button>
          <Button
            type="primary"
            onClick={handleSubmit}
            className={styles["create-button"]}
            disabled={!portfolioName.trim() || isSubmitting}
            loading={isSubmitting}
          >
            {submitButtonLabel}
          </Button>
        </>
      }
    >
      <div className={styles["modal-content-wrapper"]}>
        <div className={styles["form-field"]}>
          <label className={styles["field-label"]}>Portfolio name</label>
          <Input
            placeholder="Enter portfolio name"
            value={portfolioName}
            onChange={(e) => setPortfolioName(e.target.value)}
            className={styles["portfolio-input"]}
          />
        </div>
      </div>
    </BaseModal>
  );
};
