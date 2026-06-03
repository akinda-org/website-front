import React, { useState } from "react";
import { App, Form, Modal, Popconfirm, Switch } from "antd";
import { useTranslation } from "react-i18next";
import { Button } from "../../../components/CustomAntdComponents/Button";
import { Input } from "../../../components/CustomAntdComponents/Input";
import {
  useDeleteCard,
  useUpdateCard,
} from "../../../../api/services/card.hooks";
import type { Card } from "../../../../api/services/card.type";
import {
  formatExpireDate,
  getCardBrand,
  getCardTitle,
} from "../utils/cardDisplay";
import { PaymentMethodBrandIcon } from "./PaymentMethodBrandIcon";
import styles from "./CheckoutPaymentMethods.module.css";

const PlusIcon = () => (
  <svg
    className={styles.addIcon}
    width="20"
    height="20"
    viewBox="0 0 20 20"
    fill="none"
    aria-hidden
  >
    <path
      d="M10 4.16699V15.8337M4.16699 10H15.8337"
      stroke="currentColor"
      strokeWidth="1.67"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

interface EditCardFormValues {
  card_name: string;
  is_default?: boolean;
}

interface Props {
  cards: Card[];
  selectedCardId: string | null;
  onSelectCard: (cardId: string) => void;
  onAddPaymentMethod: () => void;
  onCardDeleted?: (deletedId: string) => void;
  /** When true, renders list without outer panel border (e.g. inside a modal). */
  embedded?: boolean;
  /** Hide delete action (subscription payment modal per design). */
  showDelete?: boolean;
}

export const CheckoutPaymentMethods: React.FC<Props> = ({
  cards,
  selectedCardId,
  onSelectCard,
  onAddPaymentMethod,
  onCardDeleted,
  embedded = false,
  showDelete = true,
}) => {
  const { t } = useTranslation();
  const { message } = App.useApp();
  const [form] = Form.useForm<EditCardFormValues>();
  const [editingCard, setEditingCard] = useState<Card | null>(null);

  const updateCardMutation = useUpdateCard();
  const deleteCardMutation = useDeleteCard();

  const handleSetDefault = async (card: Card, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await updateCardMutation.mutateAsync({
        id: card.id,
        data: { is_default: true },
      });
    } catch {
      message.error(t("pages.subscriptions.checkout.setDefaultFailed"));
    }
  };

  const handleEdit = (card: Card, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingCard(card);
    form.setFieldsValue({
      card_name: card.card_name ?? "",
      is_default: card.is_default,
    });
  };

  const handleDelete = async (cardId: string) => {
    try {
      await deleteCardMutation.mutateAsync(cardId);
      onCardDeleted?.(cardId);
    } catch {
      message.error(t("pages.subscriptions.checkout.deleteCardFailed"));
    }
  };

  const handleEditSubmit = async (values: EditCardFormValues) => {
    if (!editingCard) return;
    try {
      await updateCardMutation.mutateAsync({
        id: editingCard.id,
        data: {
          card_name: values.card_name,
          is_default: values.is_default,
        },
      });
      setEditingCard(null);
      form.resetFields();
    } catch {
      message.error(t("pages.subscriptions.checkout.editCardFailed"));
    }
  };

  const closeEditModal = () => {
    setEditingCard(null);
    form.resetFields();
  };

  const content = (
    <>
        {cards.length > 0 && (
          <div
            className={`${styles.list} ${embedded ? styles.listEmbedded : ""}`}
            role="radiogroup"
          >
            {cards.map((card) => {
              const isSelected = selectedCardId === card.id;
              return (
                <button
                  key={card.id}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  className={`${styles.cardOption} ${isSelected ? styles.cardOptionSelected : ""}`}
                  onClick={() => onSelectCard(card.id)}
                >
                  <div className={styles.cardBody}>
                    <div className={styles.brandBox}>
                      <PaymentMethodBrandIcon brand={getCardBrand(card)} />
                    </div>
                    <div className={styles.cardDetails}>
                      <p className={styles.cardTitle}>{getCardTitle(card)}</p>
                      <p className={styles.cardSubtitle}>
                        {t("pages.subscriptions.checkout.expiry", {
                          date: formatExpireDate(card.expire_date),
                        })}
                      </p>
                      <div className={styles.cardActions}>
                        {card.is_default ? (
                          <span className={styles.actionDefault}>
                            {t("pages.subscriptions.checkout.defaultLabel")}
                          </span>
                        ) : (
                          <button
                            type="button"
                            className={styles.actionLink}
                            onClick={(e) => handleSetDefault(card, e)}
                            disabled={updateCardMutation.isPending}
                          >
                            {t("pages.subscriptions.checkout.setAsDefault")}
                          </button>
                        )}
                        <button
                          type="button"
                          className={styles.actionEdit}
                          onClick={(e) => handleEdit(card, e)}
                        >
                          {t("pages.subscriptions.checkout.edit")}
                        </button>
                        {showDelete && (
                          <Popconfirm
                            title={t("pages.cards.deleteCard")}
                            description={t("pages.cards.deleteConfirm")}
                            onConfirm={() => handleDelete(card.id)}
                            okText={t("pages.cards.deleteOk")}
                            cancelText={t("pages.cards.cancel")}
                            okButtonProps={{ danger: true }}
                          >
                            <button
                              type="button"
                              className={styles.actionDelete}
                              onClick={(e) => e.stopPropagation()}
                              disabled={deleteCardMutation.isPending}
                            >
                              {t("pages.subscriptions.checkout.delete")}
                            </button>
                          </Popconfirm>
                        )}
                      </div>
                    </div>
                  </div>
                  <span
                    className={`${styles.radio} ${isSelected ? styles.radioSelected : ""}`}
                    aria-hidden
                  >
                    {isSelected && <span className={styles.radioCheck}>✓</span>}
                  </span>
                </button>
              );
            })}
          </div>
        )}

        <button
          type="button"
          className={styles.addButton}
          onClick={onAddPaymentMethod}
        >
          <PlusIcon />
          {t("pages.subscriptions.checkout.addPaymentMethod")}
        </button>
    </>
  );

  return (
    <>
      {embedded ? content : <div className={styles.panel}>{content}</div>}

      <Modal
        title={t("pages.subscriptions.checkout.editCardTitle")}
        open={Boolean(editingCard)}
        onCancel={closeEditModal}
        footer={null}
        width={480}
        centered
        destroyOnClose
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleEditSubmit}
        >
          <Form.Item
            name="card_name"
            label={t("pages.cards.cardholderName")}
            rules={[
              {
                required: true,
                message: t("pages.cards.cardholderRequired"),
              },
            ]}
          >
            <Input size="large" maxLength={50} />
          </Form.Item>
          <Form.Item
            name="is_default"
            label={t("pages.cards.setDefaultCard")}
            valuePropName="checked"
          >
            <Switch />
          </Form.Item>
          <Form.Item style={{ marginBottom: 0 }}>
            <div style={{ display: "flex", gap: 12, justifyContent: "flex-end" }}>
              <Button onClick={closeEditModal} size="large">
                {t("pages.cards.cancel")}
              </Button>
              <Button
                type="primary"
                htmlType="submit"
                size="large"
                loading={updateCardMutation.isPending}
              >
                {t("pages.subscriptions.checkout.saveCard")}
              </Button>
            </div>
          </Form.Item>
        </Form>
      </Modal>
    </>
  );
};
