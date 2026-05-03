import { App, Radio, Spin, Typography } from "antd";
import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { PageTitle } from "../../components/PageTitle/PageTitle";
import { Button } from "../../components/CustomAntdComponents/Button";
import { useCards } from "../../../api/services/card.hooks";
import { usePricingPlan } from "../../../api/services/pricing-plan.hooks";
import type { Card } from "../../../api/services/card.type";
import { Paths } from "../../../router/paths";
import AddPaymentMethodModal from "./components/AddPaymentMethodModal";
import OrderSummaryModal from "./components/OrderSummaryModal";
import styles from "./index.module.css";

const { Title, Text } = Typography;

function PaymentDetails() {
  const { message } = App.useApp();
  const navigate = useNavigate();
  const { planId: planIdParam } = useParams<{ planId: string }>();

  const planId = planIdParam ? parseInt(planIdParam, 10) : undefined;
  const { data: plan, isLoading: isPlanLoading } = usePricingPlan(planId || 0);
  const { data: cards, isLoading: isCardsLoading } = useCards();

  const [selectedCardId, setSelectedCardId] = useState<string | null>(null);
  const [newCardToken, setNewCardToken] = useState<string | null>(null);
  const [phoneNumber, setPhoneNumber] = useState<string>("");
  const [addPaymentModalOpen, setAddPaymentModalOpen] = useState(false);
  const [orderSummaryOpen, setOrderSummaryOpen] = useState(false);

  useEffect(() => {
    if (!planId) {
      message.error("No plan selected. Redirecting to subscriptions...");
      navigate(Paths.SUBSCRIPTIONS);
    }
  }, [planId, navigate, message]);

  useEffect(() => {
    if (cards && cards.length > 0) {
      const defaultCard = cards.find((card) => card.is_default);
      if (defaultCard) {
        setSelectedCardId(defaultCard.id);
      } else {
        setSelectedCardId(cards[0].id);
      }
    }
  }, [cards]);

  const handleCardAdded = (cardToken: string, phone: string) => {
    setNewCardToken(cardToken);
    setPhoneNumber(phone);
    setAddPaymentModalOpen(false);
    message.success("Card verified successfully!");
  };

  const handleStripeCardAdded = () => {
    setAddPaymentModalOpen(false);
    message.success("Card added successfully!");
  };

  const handleActivateSubscription = () => {
    if (!planId) {
      message.error("No plan selected");
      return;
    }
    setOrderSummaryOpen(true);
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

  if (isPlanLoading || isCardsLoading) {
    return (
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          minHeight: "400px",
        }}
      >
        <Spin size="large" />
      </div>
    );
  }

  if (!plan) {
    return (
      <div>
        <PageTitle withoutMb>
          <div style={{ marginBottom: "20px" }}>Payment Details</div>
        </PageTitle>
        <div style={{ textAlign: "center", padding: "48px" }}>
          <Text>Plan not found</Text>
        </div>
      </div>
    );
  }

  const period =
    plan.plan.duration === 30
      ? "monthly"
      : plan.plan.duration === 365
        ? "yearly"
        : "monthly";

  return (
    <div className={styles.container}>
      <div className={styles.backgroundImage}>
        <img src="/Background_pattern_decorative.png" alt="Background" />
      </div>
      <div className={styles.content}>
        <PageTitle withoutMb>
          <div style={{ marginBottom: "20px" }}>Payment Details</div>
        </PageTitle>

        <div className={styles.planInfo}>
          <Title level={4}>{plan.plan.name}</Title>
          <Text className={styles.price}>
            ${plan.plan.price} {period === "monthly" ? "per month" : "per year"}
          </Text>
        </div>

        <div className={styles.cardSelection}>
          <Title level={5}>Select Payment Method</Title>

          {cards && cards.length > 0 && (
            <Radio.Group
              value={selectedCardId}
              onChange={(e) => setSelectedCardId(e.target.value)}
              className={styles.cardList}
            >
              {cards.map((card: Card) => (
                <Radio
                  key={card.id}
                  value={card.id}
                  className={styles.cardItem}
                >
                  <div className={styles.cardInfo}>
                    <div className={styles.cardNameContainer}>
                      <span className={styles.cardName}>{card.card_name}</span>
                      {card.is_default && (
                        <span className={styles.defaultBadge}>Default</span>
                      )}
                    </div>
                    <div className={styles.cardNumber}>
                      {formatCardNumber(card.card_number)}
                    </div>
                    <div className={styles.cardExpire}>
                      Expires {formatExpireDate(card.expire_date)}
                    </div>
                  </div>
                </Radio>
              ))}
            </Radio.Group>
          )}

          <Button
            type="default"
            onClick={() => setAddPaymentModalOpen(true)}
            className={styles.addCardButton}
          >
            + Add New Card
          </Button>

          <Button
            type="primary"
            size="large"
            block
            onClick={handleActivateSubscription}
            disabled={!selectedCardId && !newCardToken}
            className={styles.activateButton}
          >
            Activate Subscription
          </Button>
        </div>
      </div>

      <AddPaymentMethodModal
        open={addPaymentModalOpen}
        onCancel={() => setAddPaymentModalOpen(false)}
        onCardAdded={handleCardAdded}
        onStripeCardAdded={handleStripeCardAdded}
      />

      {plan && (
        <OrderSummaryModal
          open={orderSummaryOpen}
          onClose={() => setOrderSummaryOpen(false)}
          plan={plan}
          selectedCardId={selectedCardId}
          newCardToken={newCardToken}
          phoneNumber={phoneNumber}
        />
      )}
    </div>
  );
}

export default PaymentDetails;
