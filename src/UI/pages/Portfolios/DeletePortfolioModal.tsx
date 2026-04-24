import React from "react";
import { useTranslation } from "react-i18next";
import { TrashtIcon } from "../../../assets/icons";
import { BaseModal } from "../../components/CustomAntdComponents/BaseModal";
import { Button } from "../../components/CustomAntdComponents/Button";
import { usePortfoliosContext } from "./Portfolios.context";

export const DeletePortfolioModal: React.FC = () => {
  const { t } = useTranslation();
  const {
    isDeleteModalOpen,
    closeDeleteModal,
    portfolioToDelete,
    deletePortfolio,
    isDeletingPortfolio,
  } = usePortfoliosContext();

  const handleDelete = async () => {
    if (!portfolioToDelete) {
      return;
    }

    await deletePortfolio(portfolioToDelete.id);
  };

  const subtitle = portfolioToDelete?.name
    ? t("pages.portfolios.deleteModal.subtitle", {
        name: portfolioToDelete.name,
      })
    : t("pages.portfolios.deleteModal.subtitleFallback");

  return (
    <BaseModal
      open={isDeleteModalOpen}
      onCancel={closeDeleteModal}
      width={400}
      title={t("pages.portfolios.deleteModal.title")}
      subtitle={subtitle}
      icon={<TrashtIcon />}
      footer={
        <>
          <Button onClick={closeDeleteModal} disabled={isDeletingPortfolio}>
            {t("pages.portfolios.deleteModal.cancel")}
          </Button>
          <Button
            type="primary"
            danger
            onClick={handleDelete}
            loading={isDeletingPortfolio}
          >
            {t("pages.portfolios.deleteModal.delete")}
          </Button>
        </>
      }
    >
      <p>{t("pages.portfolios.deleteModal.body")}</p>
    </BaseModal>
  );
};

