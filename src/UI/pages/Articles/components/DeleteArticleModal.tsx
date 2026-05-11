import React from "react";
import { useTranslation } from "react-i18next";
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
  const { t } = useTranslation();
  const handleDelete = async () => {
    if (!article) {
      return;
    }

    await onDelete(article.id);
  };

  const subtitle = article?.title
    ? t("pages.articles.deleteModal.subtitle", { title: article.title })
    : t("pages.articles.deleteModal.subtitleFallback");

  return (
    <BaseModal
      open={open}
      onCancel={onCancel}
      width={400}
      title={t("pages.articles.deleteModal.title")}
      subtitle={subtitle}
      icon={<TrashtIcon />}
      footer={
        <>
          <Button onClick={onCancel} disabled={isDeleting}>
            {t("pages.articles.deleteModal.cancel")}
          </Button>
          <Button
            type="primary"
            danger
            onClick={handleDelete}
            loading={isDeleting}
          >
            {t("pages.articles.deleteModal.delete")}
          </Button>
        </>
      }
    >
      <p>{t("pages.articles.deleteModal.body")}</p>
    </BaseModal>
  );
};

