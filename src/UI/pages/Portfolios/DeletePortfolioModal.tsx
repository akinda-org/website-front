import React from "react";
import { TrashtIcon } from "../../../assets/icons";
import { BaseModal } from "../../components/CustomAntdComponents/BaseModal";
import { Button } from "../../components/CustomAntdComponents/Button";
import { usePortfoliosContext } from "./Portfolios.context";

export const DeletePortfolioModal: React.FC = () => {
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

  const portfolioName = portfolioToDelete?.name ?? "this portfolio";

  return (
    <BaseModal
      open={isDeleteModalOpen}
      onCancel={closeDeleteModal}
      width={400}
      title="Delete Portfolio"
      subtitle={`Are you sure you want to delete "${portfolioName}"? This action cannot be undone.`}
      icon={<TrashtIcon />}
      footer={
        <>
          <Button onClick={closeDeleteModal} disabled={isDeletingPortfolio}>
            Cancel
          </Button>
          <Button
            type="primary"
            danger
            onClick={handleDelete}
            loading={isDeletingPortfolio}
          >
            Delete
          </Button>
        </>
      }
    >
      <p>
        Deleting this portfolio will remove it from the list permanently. Any
        associated data will no longer be accessible.
      </p>
    </BaseModal>
  );
};

