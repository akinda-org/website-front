import React, { useCallback, useEffect, useState } from "react";
import { App, Spin } from "antd";
import { useTranslation } from "react-i18next";
import { useQueryClient } from "@tanstack/react-query";
import { CreditCardIcon } from "../../../../assets/icons";
import { updateCard } from "../../../../api/services/card.api";
import { cardKeys, useCards } from "../../../../api/services/card.hooks";
import { pricingPlanKeys } from "../../../../api/services/pricing-plan.hooks";
import { BaseModal } from "../../../components/CustomAntdComponents/BaseModal";
import { Button } from "../../../components/CustomAntdComponents/Button";
import AddPaymentMethodModal from "../../PaymentDetails/components/AddPaymentMethodModal";
import { CheckoutPaymentMethods } from "../../PaymentDetails/components/CheckoutPaymentMethods";
import styles from "./EditPaymentDetailsModal.module.css";

interface EditPaymentDetailsModalProps {
  open: boolean;
  currentCardId: string | null;
  onCancel: () => void;
}

export const EditPaymentDetailsModal: React.FC<EditPaymentDetailsModalProps> = ({
  open,
  currentCardId,
  onCancel,
}) => {
  const { t } = useTranslation();
  const { message } = App.useApp();
  const queryClient = useQueryClient();
  const { data: cards, isLoading, refetch } = useCards();

  const [selectedCardId, setSelectedCardId] = useState<string | null>(null);
  const [addPaymentModalOpen, setAddPaymentModalOpen] = useState(false);
  const [isConfirming, setIsConfirming] = useState(false);

  const resolveInitialSelection = useCallback(() => {
    if (!cards?.length) return null;
    if (currentCardId && cards.some((c) => c.id === currentCardId)) {
      return currentCardId;
    }
    const defaultCard = cards.find((c) => c.is_default);
    return defaultCard?.id ?? cards[0].id;
  }, [cards, currentCardId]);

  useEffect(() => {
    if (!open) return;
    setSelectedCardId(resolveInitialSelection());
  }, [open, resolveInitialSelection]);

  const handleClose = () => {
    if (isConfirming) return;
    onCancel();
  };

  const handleConfirm = async () => {
    if (!selectedCardId || !cards?.length) return;

    const selected = cards.find((c) => c.id === selectedCardId);
    if (!selected) return;

    const alreadyActive =
      selected.id === currentCardId && selected.is_default;

    if (alreadyActive) {
      handleClose();
      return;
    }

    setIsConfirming(true);
    try {
      if (!selected.is_default) {
        await updateCard(selected.id, { is_default: true });
        await queryClient.invalidateQueries({ queryKey: cardKeys.lists() });
      }
      await queryClient.invalidateQueries({
        queryKey: pricingPlanKeys.paymentInfo(),
      });
      message.success(t("pages.subscriptions.payment.paymentMethodUpdated"));
      onCancel();
    } catch {
      message.error(
        t("pages.subscriptions.payment.paymentMethodUpdateFailed"),
      );
    } finally {
      setIsConfirming(false);
    }
  };

  const handleCardAdded = (_cardToken: string, _phoneNumber: string) => {
    setAddPaymentModalOpen(false);
    void refetch().then(() => {
      message.success(t("pages.subscriptions.payment.cardVerifiedSuccess"));
    });
  };

  const handleStripeCardAdded = () => {
    setAddPaymentModalOpen(false);
    void refetch().then(() => {
      message.success(t("pages.subscriptions.payment.cardAddedSuccess"));
    });
  };

  const loading = isLoading || isConfirming;

  return (
    <>
      <BaseModal
        open={open}
        onCancel={handleClose}
        className={styles.modal}
        width={480}
        title={t("pages.subscriptions.payment.editPaymentDetailsTitle")}
        icon={
          <div className={styles.iconWrapper}>
            <CreditCardIcon style={{ fontSize: 24 }} />
          </div>
        }
        iconWithBorder={false}
        loading={loading}
        footer={
          <>
            <Button
              onClick={handleClose}
              disabled={loading}
              className={styles.cancelButton}
              block
            >
              {t("pages.cards.cancel")}
            </Button>
            <Button
              type="primary"
              onClick={handleConfirm}
              loading={loading}
              disabled={!selectedCardId || !cards?.length}
              className={styles.confirmButton}
              block
            >
              {t("pages.subscriptions.payment.confirmPaymentMethod")}
            </Button>
          </>
        }
      >
        <div className={styles.body}>
          {isLoading ? (
            <div className={styles.loading}>
              <Spin />
            </div>
          ) : (
            <CheckoutPaymentMethods
              embedded
              showDelete={false}
              cards={cards ?? []}
              selectedCardId={selectedCardId}
              onSelectCard={setSelectedCardId}
              onAddPaymentMethod={() => setAddPaymentModalOpen(true)}
            />
          )}
        </div>
      </BaseModal>

      <AddPaymentMethodModal
        open={addPaymentModalOpen}
        onCancel={() => setAddPaymentModalOpen(false)}
        onCardAdded={handleCardAdded}
        onStripeCardAdded={handleStripeCardAdded}
      />
    </>
  );
};
