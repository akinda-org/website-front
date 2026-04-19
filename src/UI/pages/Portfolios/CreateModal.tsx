import { message } from "antd";
import { useEffect, useMemo, useRef, useState } from "react";
import { is402Error } from "../../../api/utils/error.utils";
import { BigFolderIcon, LinkIcon } from "../../../assets/icons";
import { LockDisplay } from "../../components/LockDisplay/LockDisplay";
import { BaseModal } from "../../components/CustomAntdComponents/BaseModal";
import { Button } from "../../components/CustomAntdComponents/Button";
import { Input } from "../../components/CustomAntdComponents/Input";
import styles from "./CreateModal.module.css";
import { usePortfoliosContext } from "./Portfolios.context";

export const CreateModal: React.FC = () => {
  const [portfolioName, setPortfolioName] = useState<string>("");
  const [isPortfolioLimit402, setIsPortfolioLimit402] = useState(false);
  const [portfolio402IsEditMode, setPortfolio402IsEditMode] = useState(false);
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
      setIsPortfolioLimit402(false);
      if (isEditMode && editingPortfolio) {
        setPortfolioName(editingPortfolio.name);
      } else {
        setPortfolioName("");
      }
    }
  }, [isCreateModalOpen, isEditMode, editingPortfolio]);

  const modalTitle = useMemo(
    () => (isEditMode ? "Update Portfolio" : "Create Portfolio"),
    [isEditMode],
  );

  const modalSubtitle = useMemo(
    () =>
      isEditMode
        ? "Rename the selected portfolio folder"
        : "Please enter a name for portfolio",
    [isEditMode],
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
      if (is402Error(error)) {
        setPortfolio402IsEditMode(isEditMode);
        closeCreateModal();
        resetForm();
        setIsPortfolioLimit402(true);
        return;
      }
      console.error("Saving portfolio failed:", error);
    }
  };

  const handleCancel = () => {
    setIsPortfolioLimit402(false);
    closeCreateModal();
    resetForm();
  };

  const limit402Title = portfolio402IsEditMode
    ? "Update Portfolio"
    : "Create Portfolio";
  const limit402Subtitle = portfolio402IsEditMode
    ? "Upgrade your plan to rename and manage portfolio folders."
    : "Upgrade your plan to create more portfolio folders and organize your investments.";

  const modalOpen = isCreateModalOpen || isPortfolioLimit402;
  const activeWidth = isPortfolioLimit402 ? 960 : 400;
  const widthWhileOpenRef = useRef(activeWidth);

  useEffect(() => {
    if (modalOpen) {
      widthWhileOpenRef.current = activeWidth;
    }
  }, [modalOpen, activeWidth]);

  const modalWidth = modalOpen ? activeWidth : widthWhileOpenRef.current;

  return (
    <BaseModal
      open={modalOpen}
      onCancel={handleCancel}
      width={modalWidth}
      title={isPortfolioLimit402 ? limit402Title : modalTitle}
      subtitle={isPortfolioLimit402 ? limit402Subtitle : modalSubtitle}
      icon={isPortfolioLimit402 ? <LinkIcon /> : <BigFolderIcon />}
      iconWithBorder={isPortfolioLimit402}
      footer={
        isPortfolioLimit402 ? undefined : (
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
        )
      }
    >
      {isPortfolioLimit402 ? (
        <LockDisplay status={402} height="360px" />
      ) : (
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
      )}
    </BaseModal>
  );
};
