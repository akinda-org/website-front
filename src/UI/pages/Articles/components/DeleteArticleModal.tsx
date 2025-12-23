import React from "react";
import { TrashtIcon } from "../../../../assets/icons";
import { BaseModal } from "../../../components/CustomAntdComponents/BaseModal";
import { Button } from "../../../components/CustomAntdComponents/Button";
import type { Article } from "../../../../api/services/article.type";

interface DeleteArticleModalProps {
  open: boolean;
  onCancel: () => void;
  article: Article | null;
  onDelete: (articleId: string) => Promise<void>;
  isDeleting: boolean;
}

export const DeleteArticleModal: React.FC<DeleteArticleModalProps> = ({
  open,
  onCancel,
  article,
  onDelete,
  isDeleting,
}) => {
  const handleDelete = async () => {
    if (!article) {
      return;
    }

    await onDelete(article.id);
  };

  const articleTitle = article?.title ?? "this article";

  return (
    <BaseModal
      open={open}
      onCancel={onCancel}
      width={400}
      title="Delete Article"
      subtitle={`Are you sure you want to delete "${articleTitle}"? This action cannot be undone.`}
      icon={<TrashtIcon />}
      footer={
        <>
          <Button onClick={onCancel} disabled={isDeleting}>
            Cancel
          </Button>
          <Button
            type="primary"
            danger
            onClick={handleDelete}
            loading={isDeleting}
          >
            Delete
          </Button>
        </>
      }
    >
      <p>
        Deleting this article will remove it from the list permanently. Any
        associated data will no longer be accessible.
      </p>
    </BaseModal>
  );
};

