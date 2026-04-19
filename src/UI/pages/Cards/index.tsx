import {
  Divider,
  Empty,
  Flex,
  Form,
  Modal,
  Popconfirm,
  Switch,
  Tag,
  Typography,
} from "antd";
import { PlusOutlined, CreditCardOutlined } from "@ant-design/icons";
import { useState } from "react";
import { PageTitle } from "../../components/PageTitle/PageTitle";
import { Button } from "../../components/CustomAntdComponents/Button";
import { Input } from "../../components/CustomAntdComponents/Input";
import {
  useCards,
  useUpdateCard,
  useDeleteCard,
  cardKeys,
} from "../../../api/services/card.hooks";
import { useQueryClient } from "@tanstack/react-query";
import type { Card } from "../../../api/services/card.type";
import { EditIcon, TrashtIcon } from "../../../assets/icons";
import { CardsAddCardFlow } from "./components/CardsAddCardFlow";
import { useAddPaymentMethodModalStyles } from "../PaymentDetails/components/addPaymentMethodModal.styles";
import styles from "./index.module.css";

const { Text } = Typography;

interface EditCardFormValues {
  card_name: string;
  is_default?: boolean;
}

export default function Cards() {
  const addPaymentModalClasses = useAddPaymentMethodModalStyles();
  const [form] = Form.useForm<EditCardFormValues>();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [showAddCardFlow, setShowAddCardFlow] = useState(false);
  const [selectedCard, setSelectedCard] = useState<Card | null>(null);
  const queryClient = useQueryClient();

  const { data: cards, isLoading } = useCards();
  const updateCardMutation = useUpdateCard();
  const deleteCardMutation = useDeleteCard();

  const handleAddCard = () => {
    setShowAddCardFlow(true);
  };

  const handleExitAddFlow = () => {
    setShowAddCardFlow(false);
  };

  const handleEditCard = (card: Card) => {
    setSelectedCard(card);
    form.setFieldsValue({
      card_name: card.card_name,
      is_default: card.is_default,
    });
    setIsModalOpen(true);
  };

  const handleDeleteCard = async (cardId: string) => {
    try {
      await deleteCardMutation.mutateAsync(cardId);
      queryClient.invalidateQueries({ queryKey: cardKeys.all });
    } catch (error) {
      console.error("Delete card error:", error);
    }
  };

  // const handleToggleActive = async (card: Card) => {
  //   try {
  //     await updateCardMutation.mutateAsync({
  //       id: card.id,
  //       data: {
  //         is_active: !card.is_active,
  //       },
  //     });
  //   } catch (error) {
  //     console.error("Toggle active error:", error);
  //   }
  // };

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

  const handleEditFormSubmit = async (values: EditCardFormValues) => {
    if (!selectedCard) return;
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
          <PageTitle withoutMb>My Cards</PageTitle>
          <Text type="secondary" className={styles.subtitle}>
            Manage your payment cards and set default card for subscriptions
          </Text>
        </div>
        <Button
          size="large"
          type="primary"
          icon={<PlusOutlined />}
          onClick={handleAddCard}
        >
          Add Card
        </Button>
      </Flex>
      <Divider className={styles.divider} />

      {!isLoading && (!cards || cards.length === 0) ? (
        <Empty
          image={
            <CreditCardOutlined style={{ fontSize: 64, color: "#d9d9d9" }} />
          }
          imageStyle={{ height: 120 }}
          description={
            <div>
              <Text type="secondary" style={{ fontSize: "16px" }}>
                No cards added yet
              </Text>
              <div style={{ marginTop: 8 }}>
                <Text type="secondary">
                  Add your first payment card to start using subscription
                  services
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
            Add Your First Card
          </Button>
        </Empty>
      ) : (
        <div className={styles.cardsGrid}>
          {cards?.map((card: Card) => (
            <div key={card.id} className={styles.cardItem}>
              <div className={styles.cardInfo}>
                <Flex
                  justify="space-between"
                  align="flex-start"
                  style={{ marginBottom: 12 }}
                >
                  <Flex gap={8} align="center">
                    <CreditCardOutlined
                      style={{ color: "#7f56d9", fontSize: "20px" }}
                    />
                    <Typography.Title
                      level={5}
                      style={{ margin: 0, fontSize: "16px" }}
                    >
                      {card.card_name}
                    </Typography.Title>
                  </Flex>
                  {card.is_default && (
                    <Tag color="purple" style={{ margin: 0 }}>
                      Default
                    </Tag>
                  )}
                </Flex>

                <div className={styles.cardNumber}>
                  {formatCardNumber(card.card_number)}
                </div>

                <Flex
                  justify="space-between"
                  align="center"
                  style={{ marginTop: 12 }}
                >
                  <div className={styles.cardExpire}>
                    Expires {formatExpireDate(card.expire_date)}
                  </div>
                  {/* <Flex gap={8} align="center">
                    <Switch
                      checked={card.is_active}
                      onChange={() => handleToggleActive(card)}
                      disabled={updateCardMutation.isPending}
                      size="small"
                    />
                    <Tag color={card.is_active ? "green" : "red"}>
                      {card.is_active ? "Active" : "Inactive"}
                    </Tag>
                  </Flex> */}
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
                      Set Default
                    </Button>
                  )}
                  <Button
                    type="link"
                    size="small"
                    icon={<EditIcon />}
                    onClick={() => handleEditCard(card)}
                  >
                    Edit
                  </Button>
                  <Popconfirm
                    title="Delete Card"
                    description={
                      <div>
                        <Text>Are you sure you want to delete this card?</Text>
                        {card.is_default && (
                          <div style={{ marginTop: 8 }}>
                            <Text type="warning">
                              This is your default card. You may want to set
                              another card as default first.
                            </Text>
                          </div>
                        )}
                      </div>
                    }
                    onConfirm={() => handleDeleteCard(card.id)}
                    okText="Yes, Delete"
                    cancelText="Cancel"
                    okButtonProps={{ danger: true }}
                  >
                    <Button
                      type="link"
                      size="small"
                      danger
                      icon={<TrashtIcon />}
                      disabled={deleteCardMutation.isPending}
                    >
                      Delete
                    </Button>
                  </Popconfirm>
                </Flex>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal
        open={showAddCardFlow}
        onCancel={handleExitAddFlow}
        footer={null}
        width={600}
        centered
        closable={false}
        destroyOnClose
        className={addPaymentModalClasses.modal}
        maskClosable={false}
      >
        <CardsAddCardFlow open={showAddCardFlow} onExit={handleExitAddFlow} />
      </Modal>

      <Modal
        title={
          <Flex align="center" gap={8}>
            <CreditCardOutlined style={{ color: "#7f56d9" }} />
            <span>Edit Card</span>
          </Flex>
        }
        open={isModalOpen}
        onCancel={handleModalCancel}
        footer={null}
        width={600}
        centered
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleEditFormSubmit}
          className={styles.form}
        >
          <Form.Item
            name="card_name"
            label="Cardholder Name"
            rules={[
              { required: true, message: "Please enter cardholder name!" },
              {
                min: 2,
                message: "Cardholder name must be at least 2 characters",
              },
              {
                max: 50,
                message: "Cardholder name must not exceed 50 characters",
              },
            ]}
            tooltip="Enter the name as it appears on your card"
          >
            <Input placeholder="John Doe" size="large" maxLength={50} />
          </Form.Item>

          <Form.Item
            name="is_default"
            label="Set as Default Card"
            valuePropName="checked"
            tooltip="Default card will be used automatically for new subscriptions"
          >
            <Switch />
          </Form.Item>

          <Form.Item>
            <Flex gap={12} justify="flex-end" className={styles.formActions}>
              <Button onClick={handleModalCancel} size="large">
                Cancel
              </Button>
              <Button
                type="primary"
                htmlType="submit"
                size="large"
                loading={updateCardMutation.isPending}
              >
                Update Card
              </Button>
            </Flex>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
