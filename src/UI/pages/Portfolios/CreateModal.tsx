import { message } from "antd";
import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { BigFolderIcon } from "../../../assets/icons";
import { BaseModal } from "../../components/CustomAntdComponents/BaseModal";
import { Button } from "../../components/CustomAntdComponents/Button";
import { Input } from "../../components/CustomAntdComponents/Input";
import styles from "./CreateModal.module.css";
import { usePortfoliosContext } from "./Portfolios.context";

export const CreateModal: React.FC = () => {
  const { t } = useTranslation();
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
    () =>
      isEditMode
        ? t("pages.portfolios.createModal.updateTitle")
        : t("pages.portfolios.createModal.createTitle"),
    [isEditMode, t]
  );

  const modalSubtitle = useMemo(
    () =>
      isEditMode
        ? t("pages.portfolios.createModal.updateSubtitle")
        : t("pages.portfolios.createModal.createSubtitle"),
    [isEditMode, t]
  );

  const submitButtonLabel = isEditMode
    ? t("pages.portfolios.createModal.update")
    : t("pages.portfolios.createModal.create");

  const resetForm = () => {
    setPortfolioName("");
  };

  const handleSubmit = async () => {
    const trimmedName = portfolioName.trim();
    if (!trimmedName) {
      message.warning(t("pages.portfolios.createModal.nameRequired"));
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
            {t("pages.portfolios.createModal.cancel")}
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
          <label className={styles["field-label"]}>
            {t("pages.portfolios.createModal.portfolioName")}
          </label>
          <Input
            placeholder={t("pages.portfolios.createModal.enterName")}
            value={portfolioName}
            onChange={(e) => setPortfolioName(e.target.value)}
            className={styles["portfolio-input"]}
          />
        </div>
      </div>
    </BaseModal>
  );
};
