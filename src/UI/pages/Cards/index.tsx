import { App, Divider, Empty, Flex, Form, Modal, Popconfirm, Switch, Tag, Typography } from "antd";
import { PlusOutlined, CreditCardOutlined, InfoCircleOutlined } from "@ant-design/icons";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { PageTitle } from "../../components/PageTitle/PageTitle";
import { Button } from "../../components/CustomAntdComponents/Button";
import { Input } from "../../components/CustomAntdComponents/Input";
import {
  useCards,
  useUpdateCard,
  useDeleteCard,
  cardKeys,
} from "../../../api/services/card.hooks";
// Using Click API methods: createCardToken and confirmCardToken from click.api.ts
import { useCreateCardToken, useConfirmCardToken } from "../../../api/services/click.hooks";
import { useQueryClient } from "@tanstack/react-query";
import type { Card } from "../../../api/services/card.type";
import { EditIcon, TrashtIcon } from "../../../assets/icons";
import OTPForm from "../PaymentDetails/components/OTPForm";
import styles from "./index.module.css";

const { Text } = Typography;

interface CardFormValues {
  card_name: string;
  card_number: string;
  expire_date: string;
  is_default?: boolean;
}

export default function Cards() {
  const { t } = useTranslation();
  const { message } = App.useApp();
  const [form] = Form.useForm<CardFormValues>();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isOTPModalOpen, setIsOTPModalOpen] = useState(false);
  const [selectedCard, setSelectedCard] = useState<Card | null>(null);
  const [verificationId, setVerificationId] = useState<string | null>(null);
  const [pendingCardData, setPendingCardData] = useState<CardFormValues | null>(null);
  const queryClient = useQueryClient();

  const { data: cards, isLoading } = useCards();
  const updateCardMutation = useUpdateCard();
  const deleteCardMutation = useDeleteCard();
  const createCardTokenMutation = useCreateCardToken();
  const confirmCardTokenMutation = useConfirmCardToken();

  const handleAddCard = () => {
    setSelectedCard(null);
    form.resetFields();
    setIsModalOpen(true);
  };

  const handleEditCard = (card: Card) => {
    setSelectedCard(card);
    form.setFieldsValue({
      card_name: card.card_name,
      card_number: formatCardNumber(card.card_number),
      expire_date: formatExpireDate(card.expire_date),
      is_default: card.is_default,
    });
    setIsModalOpen(true);
  };

  const handleDeleteCard = async (cardId: string) => {
    try {
      await deleteCardMutation.mutateAsync(cardId);
      // Explicitly invalidate cache to ensure list is refreshed
      queryClient.invalidateQueries({ queryKey: cardKeys.all });
    } catch (error) {
      console.error("Delete card error:", error);
    }
  };

  const handleToggleActive = async (card: Card) => {
    try {
      await updateCardMutation.mutateAsync({
        id: card.id,
        data: {
          is_active: !card.is_active,
        },
      });
    } catch (error) {
      console.error("Toggle active error:", error);
    }
  };

  const handleSetDefault = async (card: Card) => {
    try {
      await updateCardMutation.mutateAsync({
        id: card.id,
        data: {
          is_default: true,
        },
      });
    } catch (error) {
      console.error("Set default error:", error);
    }
  };

  const handleModalCancel = () => {
    setIsModalOpen(false);
    setSelectedCard(null);
    form.resetFields();
  };

  const handleFormSubmit = async (values: CardFormValues) => {
    if (selectedCard) {
      // Update existing card
      try {
        await updateCardMutation.mutateAsync({
          id: selectedCard.id,
          data: {
            card_name: values.card_name,
            is_default: values.is_default,
          },
        });
        handleModalCancel();
      } catch (error) {
        console.error("Update card error:", error);
      }
    } else {
      // Create new card - need to tokenize first using Click API (createCardToken from click.api.ts)
      try {
        const cardNumberWithoutSpaces = values.card_number.replace(/\s/g, "");
        const expireDateFormatted = values.expire_date.replace("/", "");

        const tokenResponse = await createCardTokenMutation.mutateAsync({
          card_number: cardNumberWithoutSpaces,
          expire_date: expireDateFormatted,
          temporary: 0,
        });

        if (tokenResponse.data.error_code !== 0) {
          message.error(
            tokenResponse.data.error_note || "Failed to create card token"
          );
          return;
        }

        setVerificationId(tokenResponse.data.verification_id);
        setPendingCardData(values);
        setIsModalOpen(false);
        setIsOTPModalOpen(true);
      } catch (error) {
        console.error("Create card token error:", error);
      }
    }
  };

  const handleOTPSubmit = async (otp: string) => {
    if (!verificationId || !pendingCardData) {
      message.error(t("pages.cards.missingVerification"));
      return;
    }

    try {
      // Confirm card token via Click API (using confirmCardToken from click.api.ts)
      const confirmResponse = await confirmCardTokenMutation.mutateAsync({
        sms_code: otp,
        verification_id: verificationId,
      });

      if (confirmResponse.data.error_code !== 0) {
        message.error(
          confirmResponse.data.error_note || "Failed to confirm card token"
        );
        return;
      }

      // Card token confirmed successfully
      // Note: Card creation via POST /cards is not called after confirmation
      
      // Invalidate cards cache to refresh the list
      queryClient.invalidateQueries({ queryKey: cardKeys.lists() });
      
      setIsOTPModalOpen(false);
      setVerificationId(null);
      setPendingCardData(null);
      form.resetFields();
    } catch (error) {
      console.error("OTP verification or card creation error:", error);
    }
  };

  const handleOTPCancel = () => {
    setIsOTPModalOpen(false);
    setVerificationId(null);
    setPendingCardData(null);
    setIsModalOpen(true);
  };

  const formatCardNumber = (cardNumber: string) => {
    const last4 = cardNumber.slice(-4);
    return `**** **** **** ${last4}`;
  };

  const formatExpireDate = (date: string) => {
    if (date.includes("/")) {
      return date;
    }
    if (date.includes("-")) {
      const [year, month] = date.split("-");
      return `${month}/${year.slice(-2)}`;
    }
    return date;
  };

  return (
    <div>
      <Flex align="center" justify="space-between" className={styles.top}>
        <div>
          <PageTitle withoutMb>{t("pages.cards.pageTitle")}</PageTitle>
          <Text type="secondary" className={styles.subtitle}>
            {t("pages.cards.subtitle")}
          </Text>
        </div>
        <Button
          size="large"
          type="primary"
          icon={<PlusOutlined />}
          onClick={handleAddCard}
        >
          {t("pages.cards.addCard")}
        </Button>
      </Flex>
      <Divider className={styles.divider} />

      {!isLoading && (!cards || cards.length === 0) ? (
        <Empty
          image={<CreditCardOutlined style={{ fontSize: 64, color: "#d9d9d9" }} />}
          imageStyle={{ height: 120 }}
          description={
            <div>
              <Text type="secondary" style={{ fontSize: "16px" }}>
                {t("pages.cards.emptyTitle")}
              </Text>
              <div style={{ marginTop: 8 }}>
                <Text type="secondary">
                  {t("pages.cards.emptyDescription")}
                </Text>
              </div>
            </div>
          }
        >
          <Button
            type="primary"
            size="large"
            icon={<PlusOutlined />}
            onClick={handleAddCard}
          >
            {t("pages.cards.addFirstCard")}
          </Button>
        </Empty>
      ) : (
        <div className={styles.cardsGrid}>
          {cards?.map((card: Card) => (
            <div key={card.id} className={styles.cardItem}>
              <div className={styles.cardInfo}>
                <Flex justify="space-between" align="flex-start" style={{ marginBottom: 12 }}>
                  <Flex gap={8} align="center">
                    <CreditCardOutlined style={{ color: "#7f56d9", fontSize: "20px" }} />
                    <Typography.Title level={5} style={{ margin: 0, fontSize: "16px" }}>
                      {card.card_name}
                    </Typography.Title>
                  </Flex>
                  {card.is_default && (
                    <Tag color="purple" style={{ margin: 0 }}>
                      {t("pages.cards.defaultTag")}
                    </Tag>
                  )}
                </Flex>
                
                <div className={styles.cardNumber}>
                  {formatCardNumber(card.card_number)}
                </div>
                
                <Flex justify="space-between" align="center" style={{ marginTop: 12 }}>
                  <div className={styles.cardExpire}>
                    {t("pages.cards.expires", {
                      date: formatExpireDate(card.expire_date),
                    })}
                  </div>
                  <Flex gap={8} align="center">
                    <Switch
                      checked={card.is_active}
                      onChange={() => handleToggleActive(card)}
                      disabled={updateCardMutation.isPending}
                      size="small"
                    />
                    <Tag color={card.is_active ? "green" : "red"}>
                      {card.is_active
                        ? t("pages.cards.active")
                        : t("pages.cards.inactive")}
                    </Tag>
                  </Flex>
                </Flex>

                <Divider style={{ margin: "16px 0" }} />

                <Flex gap={8} justify="flex-end" wrap="wrap">
                  {!card.is_default && (
                    <Button
                      type="link"
                      size="small"
                      onClick={() => handleSetDefault(card)}
                      disabled={updateCardMutation.isPending}
                    >
                      {t("pages.cards.setDefault")}
                    </Button>
                  )}
                  <Button
                    type="link"
                    size="small"
                    icon={<EditIcon />}
                    onClick={() => handleEditCard(card)}
                  >
                    {t("pages.cards.edit")}
                  </Button>
                  <Popconfirm
                    title={t("pages.cards.deleteCard")}
                    description={
                      <div>
                        <Text>{t("pages.cards.deleteConfirmLine")}</Text>
                        {card.is_default && (
                          <div style={{ marginTop: 8 }}>
                            <Text type="warning">
                              {t("pages.cards.deleteDefaultWarning")}
                            </Text>
                          </div>
                        )}
                      </div>
                    }
                    onConfirm={() => handleDeleteCard(card.id)}
                    okText={t("pages.cards.deleteOk")}
                    cancelText={t("pages.cards.cancel")}
                    okButtonProps={{ danger: true }}
                  >
                    <Button
                      type="link"
                      size="small"
                      danger
                      icon={<TrashtIcon />}
                      disabled={deleteCardMutation.isPending}
                    >
                      {t("pages.cards.delete")}
                    </Button>
                  </Popconfirm>
                </Flex>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal
        title={
          <Flex align="center" gap={8}>
            <CreditCardOutlined style={{ color: "#7f56d9" }} />
            <span>
              {selectedCard
                ? t("pages.cards.modalEditTitle")
                : t("pages.cards.modalAddTitle")}
            </span>
          </Flex>
        }
        open={isModalOpen}
        onCancel={handleModalCancel}
        footer={null}
        width={600}
        centered
      >
        {!selectedCard && (
          <div className={styles.infoBox}>
            <InfoCircleOutlined style={{ color: "#1890ff", marginRight: 8 }} />
            <Text type="secondary" style={{ fontSize: "13px" }}>
              {t("pages.cards.smsVerificationInfo")}
            </Text>
          </div>
        )}
        <Form
          form={form}
          layout="vertical"
          onFinish={handleFormSubmit}
          className={styles.form}
        >
          <Form.Item
            name="card_name"
            label={t("pages.cards.cardholderName")}
            rules={[
              {
                required: true,
                message: t("pages.cards.cardholderRequired"),
              },
              { min: 2, message: t("pages.cards.cardholderMin") },
              { max: 50, message: t("pages.cards.cardholderMax") },
            ]}
            tooltip={t("pages.cards.cardHolderTooltip")}
          >
            <Input
              placeholder={t("pages.cards.cardholderNamePlaceholder")}
              size="large"
              maxLength={50}
            />
          </Form.Item>

          {!selectedCard && (
            <>
              <Form.Item
                name="card_number"
                label={t("pages.cards.cardNumber")}
                rules={[
                  {
                    required: true,
                    message: t("pages.cards.cardNumberRequired"),
                  },
                  {
                    validator: (_, value) => {
                      if (!value) {
                        return Promise.reject(
                          new Error(t("pages.cards.cardNumberRequired")),
                        );
                      }
                      const digitsOnly = value.replace(/\s/g, "");
                      if (digitsOnly.length < 13 || digitsOnly.length > 19) {
                        return Promise.reject(
                          new Error(t("pages.cards.cardNumberLength")),
                        );
                      }
                      if (!/^\d+$/.test(digitsOnly)) {
                        return Promise.reject(
                          new Error(t("pages.cards.cardNumberDigits")),
                        );
                      }
                      return Promise.resolve();
                    },
                  },
                ]}
                tooltip={t("pages.cards.cardNumberTooltip")}
              >
                <Input
                  placeholder={t("pages.cards.cardNumberPlaceholder")}
                  maxLength={23}
                  size="large"
                  prefix={<CreditCardOutlined style={{ color: "#bfbfbf" }} />}
                  onChange={(e) => {
                    const value = e.target.value.replace(/\s/g, "");
                    const formatted = value.match(/.{1,4}/g)?.join(" ") || value;
                    form.setFieldValue("card_number", formatted);
                  }}
                />
              </Form.Item>

              <Form.Item
                name="expire_date"
                label={t("pages.cards.expiryDate")}
                rules={[
                  {
                    required: true,
                    message: t("pages.cards.expiryRequired"),
                  },
                  {
                    pattern: /^(0[1-9]|1[0-2])\/\d{2}$/,
                    message: t("pages.cards.expiryInvalid"),
                  },
                ]}
                tooltip={t("pages.cards.expiryTooltip")}
              >
                <Input
                  placeholder={t("pages.cards.expiryPlaceholder")}
                  maxLength={5}
                  size="large"
                  onChange={(e) => {
                    let value = e.target.value.replace(/\D/g, "");
                    if (value.length >= 2) {
                      value = value.slice(0, 2) + "/" + value.slice(2, 4);
                    }
                    form.setFieldValue("expire_date", value);
                  }}
                />
              </Form.Item>
            </>
          )}

          <Form.Item
            name="is_default"
            label={t("pages.cards.setDefaultCard")}
            valuePropName="checked"
            tooltip={t("pages.cards.defaultCardTooltip")}
          >
            <Switch />
          </Form.Item>

          <Form.Item>
            <Flex gap={12} justify="flex-end" className={styles.formActions}>
              <Button onClick={handleModalCancel} size="large">
                {t("pages.cards.cancel")}
              </Button>
              <Button
                type="primary"
                htmlType="submit"
                size="large"
                loading={
                  selectedCard
                    ? updateCardMutation.isPending
                    : createCardTokenMutation.isPending
                }
              >
                {selectedCard
                  ? t("pages.cards.updateCard")
                  : t("pages.cards.addCardSubmit")}
              </Button>
            </Flex>
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title={t("pages.cards.otpTitle")}
        open={isOTPModalOpen}
        onCancel={handleOTPCancel}
        footer={null}
        width={500}
        centered
      >
        <OTPForm
          phoneNumber={t("pages.cards.otpPhonePlaceholder")}
          onConfirm={handleOTPSubmit}
          onCancel={handleOTPCancel}
          isLoading={confirmCardTokenMutation.isPending}
        />
      </Modal>
    </div>
  );
}

