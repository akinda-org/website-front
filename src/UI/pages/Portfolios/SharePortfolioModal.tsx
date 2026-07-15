import { App } from "antd";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { LinkIcon } from "../../../assets/icons";
import { BaseModal } from "../../components/CustomAntdComponents/BaseModal";
import { Button } from "../../components/CustomAntdComponents/Button";
import { Input } from "../../components/CustomAntdComponents/Input";
import Switch from "../../components/CustomAntdComponents/Switch";
import { useUpdatePortfolioAccess } from "../../../api/services/portfolio.hooks";
import { usePortfoliosContext } from "./Portfolios.context";
import styles from "./SharePortfolioModal.module.css";

interface SharePortfolioModalProps {
  open: boolean;
  onCancel: () => void;
}

export const SharePortfolioModal: React.FC<SharePortfolioModalProps> = ({
  open,
  onCancel,
}) => {
  const { t } = useTranslation();
  const { message } = App.useApp();
  const { currentPortfolio } = usePortfoliosContext();
  const [isSharingEnabled, setIsSharingEnabled] = useState(false);
  const [shareableHash, setShareableHash] = useState<string | undefined>(
    undefined
  );
  const [isUpdating, setIsUpdating] = useState(false);

  const { mutateAsync: updatePortfolioAccessMutation } =
    useUpdatePortfolioAccess();

  useEffect(() => {
    // Reset state when modal opens/closes or portfolio changes
    if (!open || !currentPortfolio) {
      setIsSharingEnabled(false);
      setShareableHash(undefined);
      return;
    }

    // Check current sharing status from portfolio data
    const isPublic = currentPortfolio.access_level === "public";
    setIsSharingEnabled(isPublic);
    setShareableHash(isPublic ? currentPortfolio.share_hash : undefined);
  }, [open, currentPortfolio]);

  const handleSwitchChange = async (checked: boolean) => {
    if (!currentPortfolio) return;

    setIsUpdating(true);
    try {
      const response = await updatePortfolioAccessMutation({
        id: currentPortfolio.id,
        access_level: checked ? "public" : "private",
      });

      const isPublic = response.data?.access_level === "public";
      setIsSharingEnabled(isPublic);
      
      if (isPublic && response.data?.share_hash) {
        setShareableHash(response.data.share_hash);
      } else {
        setShareableHash(undefined);
      }
    } catch (error) {
      message.error(
        error instanceof Error
          ? error.message
          : t("pages.portfolios.shareModal.updateFailed")
      );
    } finally {
      setIsUpdating(false);
    }
  };

  const handleCopyLink = async () => {
    if (!shareableHash) return;

    const shareableLink = `${window.location.origin}/public/portfolio-folders/${shareableHash}/portfolios`;

    try {
      await navigator.clipboard.writeText(shareableLink);
      message.success(t("pages.portfolios.shareModal.linkCopied"));
    } catch (error) {
      message.error(t("pages.portfolios.shareModal.copyFailed"));
    }
  };

  const shareableLink = shareableHash
    ? `${window.location.origin}/public/portfolio-folders/${shareableHash}/portfolios`
    : "";

  return (
    <BaseModal
      open={open}
      onCancel={onCancel}
      width={500}
      title={t("pages.portfolios.shareModal.title")}
      subtitle={t("pages.portfolios.shareModal.subtitle")}
      icon={<LinkIcon />}
      iconWithBorder={false}
      loading={isUpdating}
    >
        <div className={styles["modal-content-wrapper"]}>
          <div className={styles["switch-section"]}>
            <label className={styles["switch-label"]}>
              {t("pages.portfolios.shareModal.enableSharing")}
            </label>
            <Switch
              checked={isSharingEnabled}
              onChange={handleSwitchChange}
              disabled={isUpdating}
            />
          </div>

          {isSharingEnabled && shareableLink && (
            <div className={styles["link-section"]}>
              <label className={styles["field-label"]}>
                {t("pages.portfolios.shareModal.shareableLink")}
              </label>
              <div className={styles["input-with-button"]}>
                <Input
                  value={shareableLink}
                  readOnly
                  className={styles["link-input"]}
                />
                <Button
                  type="primary"
                  onClick={handleCopyLink}
                  className={styles["copy-button"]}
                >
                  {t("pages.portfolios.shareModal.copyLink")}
                </Button>
              </div>
            </div>
          )}

          {isSharingEnabled && !shareableLink && (
            <div className={styles["loading-section"]}>
              <p className={styles["loading-text"]}>
                {t("pages.portfolios.shareModal.generatingLink")}
              </p>
            </div>
          )}
        </div>
      </BaseModal>
  );
};

