import { App, Form, Radio, Spin, Typography } from "antd";
import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { PageTitle } from "../../components/PageTitle/PageTitle";
import { Button } from "../../components/CustomAntdComponents/Button";
import { Input } from "../../components/CustomAntdComponents/Input";
import { useCards, useCreateCard } from "../../../api/services/card.hooks";
import { useBuyPricingPlan } from "../../../api/services/pricing-plan.hooks";
import { useAuth } from "../../../api/auth/AuthProvider";
import { usePricingPlan } from "../../../api/services/pricing-plan.hooks";
import { useCreateCardToken, useConfirmCardToken } from "../../../api/services/click.hooks";
import type { Card } from "../../../api/services/card.type";
import { Paths } from "../../../router/paths";
import OTPForm from "./components/OTPForm";
import styles from "./index.module.css";

const { Title, Text } = Typography;

type PaymentStep = "card-selection" | "add-card" | "otp" | "processing";

function PaymentDetails() {
  const { message } = App.useApp();
  const navigate = useNavigate();
  const { planId: planIdParam } = useParams<{ planId: string }>();
  const { user } = useAuth();
  const [form] = Form.useForm();

  const planId = planIdParam ? parseInt(planIdParam, 10) : undefined;
  const { data: plan, isLoading: isPlanLoading } = usePricingPlan(
    planId || 0
  );
  const { data: cards, isLoading: isCardsLoading } = useCards();
  const createCardMutation = useCreateCard();
  const buyPlanMutation = useBuyPricingPlan();
  const createCardTokenMutation = useCreateCardToken();
  const confirmCardTokenMutation = useConfirmCardToken();

  const [step, setStep] = useState<PaymentStep>("card-selection");
  const [selectedCardId, setSelectedCardId] = useState<string | null>(null);
  const [newCardToken, setNewCardToken] = useState<string | null>(null);
  const [verificationId, setVerificationId] = useState<string | null>(null);
  const [phoneNumber, setPhoneNumber] = useState<string>("");
  const [pendingCardData, setPendingCardData] = useState<{
    card_name: string;
    card_number: string;
    expire_date: string;
  } | null>(null);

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
    } else if (cards && cards.length === 0) {
      setStep("add-card");
    }
  }, [cards]);

  const handleAddCard = async (values: {
    card_name: string;
    card_number: string;
    expire_date: string;
  }) => {
    try {
      // Remove spaces from card number
      const cardNumberWithoutSpaces = values.card_number.replace(/\s/g, "");
      
      // Convert expire_date from MM/YY to MMYY format
      const expireDateFormatted = values.expire_date.replace("/", "");

      // Create card token via Click API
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

      // Save verification data
      setVerificationId(tokenResponse.data.verification_id);
      setPhoneNumber(tokenResponse.data.phone_number || "");
      setPendingCardData(values);
      
      // Move to OTP step
      setStep("otp");
    } catch (error) {
      console.error("Failed to create card token:", error);
      // Error is already handled by the mutation's onError
    }
  };

  const handleOTPSubmit = async (otp: string) => {
    if (!verificationId) {
      message.error("Verification ID is missing. Please try adding the card again.");
      return;
    }

    try {
      // Confirm card token via Click API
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

      // Now create the card in our system with the confirmed token
      if (!pendingCardData) {
        message.error("Card data is missing. Please try again.");
        return;
      }

      const cardNumberWithoutSpaces = pendingCardData.card_number.replace(/\s/g, "");

      const cardResponse = await createCardMutation.mutateAsync({
        card_name: pendingCardData.card_name,
        card_number: cardNumberWithoutSpaces,
        card_token: confirmResponse.data.eps_id, // Using eps_id as card_token
        expire_date: pendingCardData.expire_date,
        is_default: true,
      });

      // Set the new card as selected
      setNewCardToken(confirmResponse.data.eps_id);
      if (cardResponse.data?.id) {
        setSelectedCardId(cardResponse.data.id);
      }

      // Clear pending data
      setPendingCardData(null);
      setVerificationId(null);

      // Return to card selection or activate subscription
      setStep("card-selection");
      message.success("Card added successfully!");
    } catch (error) {
      console.error("OTP verification or card creation failed:", error);
      // Error is already handled by the mutations' onError
    }
  };

  const handleActivateSubscription = async () => {
    
    if (!planId) {
      message.error("Missing required information");
      return;
    }

    try {
      setStep("processing");

      const buyData: {
        pricing_plan_id: number;
        card_id?: string;
        card_token?: string;
        phone_number?: string;
      } = {
        pricing_plan_id: planId,
      };

      if (selectedCardId) {
        buyData.card_id = selectedCardId;
      } else if (newCardToken) {
        buyData.card_token = newCardToken;
      }

      if (phoneNumber) {
        buyData.phone_number = phoneNumber;
      }

      await buyPlanMutation.mutateAsync(buyData);

      navigate(Paths.SUBSCRIPTION_RESULT, {
        state: {
          success: true,
          planName: plan?.plan.name,
        },
      });
    } catch (error: any) {
      setStep("card-selection");
      message.error(
        error?.response?.data?.message ||
          error?.message ||
          "Failed to activate subscription"
      );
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
        <PageTitle withoutMb>Payment Details</PageTitle>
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
        <PageTitle withoutMb>Payment Details</PageTitle>

      <div className={styles.planInfo}>
        <Title level={4}>{plan.plan.name}</Title>
        <Text className={styles.price}>
          ${plan.plan.price} {period === "monthly" ? "per month" : "per year"}
        </Text>
      </div>

      {step === "processing" && (
        <div className={styles.processing}>
          <Spin size="large" />
          <Text>Processing your subscription...</Text>
        </div>
      )}

      {step === "card-selection" && (
        <div className={styles.cardSelection}>
          <Title level={5}>Select Payment Method</Title>

          {cards && cards.length > 0 && (
            <Radio.Group
              value={selectedCardId}
              onChange={(e) => setSelectedCardId(e.target.value)}
              className={styles.cardList}
            >
              {cards.map((card: Card) => (
                <Radio key={card.id} value={card.id} className={styles.cardItem}>
                  <div className={styles.cardInfo}>
                    <div className={styles.cardName}>{card.card_name}</div>
                    <div className={styles.cardNumber}>
                      {formatCardNumber(card.card_number)}
                    </div>
                    <div className={styles.cardExpire}>
                      Expires {formatExpireDate(card.expire_date)}
                    </div>
                    {card.is_default && (
                      <span className={styles.defaultBadge}>Default</span>
                    )}
                  </div>
                </Radio>
              ))}
            </Radio.Group>
          )}

          <Button
            type="default"
            onClick={() => setStep("add-card")}
            className={styles.addCardButton}
          >
            + Add New Card
          </Button>

          <Button
            type="primary"
            size="large"
            block
            onClick={handleActivateSubscription}
            disabled={!selectedCardId}
            className={styles.activateButton}
          >
            Activate Subscription
          </Button>
        </div>
      )}

      {step === "add-card" && (
        <div className={styles.addCardForm}>
          <Title level={5}>Add New Card</Title>

          <Form
            form={form}
            layout="vertical"
            onFinish={handleAddCard}
            className={styles.form}
          >
            <Form.Item
              name="card_name"
              label="Cardholder Name"
              rules={[
                { required: true, message: "Please enter cardholder name!" },
              ]}
            >
              <Input placeholder="Enter cardholder name" />
            </Form.Item>

            <Form.Item
              name="card_number"
              label="Card Number"
              rules={[
                { required: true, message: "Please enter card number!" },
                {
                  validator: (_, value) => {
                    if (!value) {
                      return Promise.reject(
                        new Error("Please enter card number!")
                      );
                    }
                    const digitsOnly = value.replace(/\s/g, "");
                    if (digitsOnly.length < 13 || digitsOnly.length > 19) {
                      return Promise.reject(
                        new Error("Card number must be between 13 and 19 digits!")
                      );
                    }
                    if (!/^\d+$/.test(digitsOnly)) {
                      return Promise.reject(
                        new Error("Card number must contain only digits!")
                      );
                    }
                    return Promise.resolve();
                  },
                },
              ]}
            >
              <Input
                placeholder="1234 5678 9012 3456"
                maxLength={23} // 19 digits + 4 spaces
                onChange={(e) => {
                  // Format card number with spaces
                  const value = e.target.value.replace(/\s/g, "");
                  const formatted = value.match(/.{1,4}/g)?.join(" ") || value;
                  form.setFieldValue("card_number", formatted);
                }}
              />
            </Form.Item>

            <Form.Item
              name="expire_date"
              label="Expiry Date"
              rules={[
                { required: true, message: "Please enter expiry date!" },
                {
                  pattern: /^(0[1-9]|1[0-2])\/\d{2}$/,
                  message: "Please enter a valid expiry date (MM/YY)!",
                },
              ]}
            >
              <Input
                placeholder="MM/YY"
                maxLength={5}
                onChange={(e) => {
                  // Format expiry date
                  let value = e.target.value.replace(/\D/g, "");
                  if (value.length >= 2) {
                    value = value.slice(0, 2) + "/" + value.slice(2, 4);
                  }
                  form.setFieldValue("expire_date", value);
                }}
              />
            </Form.Item>

            <Form.Item>
              <div className={styles.formButtons}>
                <Button
                  type="default"
                  size="large"
                  onClick={() => {
                    form.resetFields();
                    setStep("card-selection");
                  }}
                  disabled={createCardMutation.isPending}
                  className={styles.backButton}
                >
                  Back
                </Button>
                <Button
                  type="primary"
                  size="large"
                  htmlType="submit"
                  loading={createCardMutation.isPending}
                  className={styles.submitButton}
                >
                  Add Card
                </Button>
              </div>
            </Form.Item>
          </Form>
        </div>
      )}

      {step === "otp" && (
        <div className={styles.otpContainer}>
          <OTPForm
            onSuccess={handleOTPSubmit}
            onCancel={() => setStep("card-selection")}
          />
        </div>
      )}
      </div>
    </div>
  );
}

export default PaymentDetails;
