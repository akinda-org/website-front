import { App, Spin } from "antd";
import { useState, useEffect, useCallback } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate, useParams } from "react-router-dom";
import { useAuth } from "../../../api/auth/AuthProvider";
import { useCards } from "../../../api/services/card.hooks";
import {
  usePricingPlan,
  usePricingPlanHistory,
} from "../../../api/services/pricing-plan.hooks";
import { Paths } from "../../../router/paths";
import AddPaymentMethodModal from "./components/AddPaymentMethodModal";
import { CheckoutBreadcrumbs } from "./components/CheckoutBreadcrumbs";
import { CheckoutOrderSummary } from "./components/CheckoutOrderSummary";
import { CheckoutPaymentMethods } from "./components/CheckoutPaymentMethods";
import { BillingHistoryTable } from "../Subscriptions/components/BillingHistoryTable";
import { trackSubscriptionCheckoutViewed } from "../../../analytics/amplitude";
import styles from "./index.module.css";

function PaymentDetails() {
  const { t } = useTranslation();
  const { message } = App.useApp();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { planId: planIdParam } = useParams<{ planId: string }>();

  const planId = planIdParam ? parseInt(planIdParam, 10) : undefined;
  const { data: plan, isLoading: isPlanLoading } = usePricingPlan(planId || 0);
  const { data: cards, isLoading: isCardsLoading } = useCards();

  const [selectedCardId, setSelectedCardId] = useState<string | null>(null);
  const [newCardToken, setNewCardToken] = useState<string | null>(null);
  const [phoneNumber, setPhoneNumber] = useState<string>("");
  const [addPaymentModalOpen, setAddPaymentModalOpen] = useState(false);
  const [historyPage, setHistoryPage] = useState(1);
  const [historyPageSize, setHistoryPageSize] = useState(10);

  const userId = user?.id || user?.user?.id;

  const { data: historyResponse, isLoading: isHistoryLoading } =
    usePricingPlanHistory({
      user_id: userId,
      page: historyPage,
      limit: historyPageSize,
    });

  const history = historyResponse?.data?.history ?? [];
  const historyTotal = historyResponse?.data?.total ?? history.length;

  useEffect(() => {
    if (!planId) {
      message.error(t("pages.subscriptions.payment.redirectNoPlan"));
      navigate(Paths.SUBSCRIPTIONS);
    }
  }, [planId, navigate, message, t]);

  useEffect(() => {
    if (plan?.plan) {
      trackSubscriptionCheckoutViewed({
        plan_id: plan.plan.id,
        plan_name: plan.plan.name,
        price: plan.plan.price,
      });
    }
  }, [plan?.plan?.id, plan?.plan?.name, plan?.plan?.price]);

  useEffect(() => {
    if (!cards || cards.length === 0) return;
    if (selectedCardId && cards.some((c) => c.id === selectedCardId)) return;
    const defaultCard = cards.find((card) => card.is_default);
    setSelectedCardId(defaultCard?.id ?? cards[0].id);
  }, [cards, selectedCardId]);

  const handleCardAdded = (cardToken: string, phone: string) => {
    setNewCardToken(cardToken);
    setPhoneNumber(phone);
    setAddPaymentModalOpen(false);
    message.success(t("pages.subscriptions.payment.cardVerifiedSuccess"));
  };

  const handleStripeCardAdded = () => {
    setAddPaymentModalOpen(false);
    message.success(t("pages.subscriptions.payment.cardAddedSuccess"));
  };

  const handleCardDeleted = useCallback(
    (deletedId: string) => {
      if (selectedCardId === deletedId) {
        setSelectedCardId(null);
        setNewCardToken(null);
      }
    },
    [selectedCardId],
  );

  if (isPlanLoading || isCardsLoading) {
    return (
      <div className={styles.loading}>
        <Spin size="large" />
      </div>
    );
  }

  if (!plan) {
    return (
      <div className={styles.page}>
        <div className={styles.header}>
          <CheckoutBreadcrumbs />
          <h1 className={styles.title}>
            {t("pages.subscriptions.checkout.title")}
          </h1>
        </div>
        <p className={styles.emptyState}>
          {t("pages.subscriptions.payment.planNotFound")}
        </p>
      </div>
    );
  }

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <CheckoutBreadcrumbs />
        <h1 className={styles.title}>
          {t("pages.subscriptions.checkout.title")}
        </h1>
      </div>

      <div className={styles.columns}>
        <CheckoutPaymentMethods
          cards={cards ?? []}
          selectedCardId={selectedCardId}
          onSelectCard={setSelectedCardId}
          onAddPaymentMethod={() => setAddPaymentModalOpen(true)}
          onCardDeleted={handleCardDeleted}
        />

        <CheckoutOrderSummary
          plan={plan}
          selectedCardId={selectedCardId}
          newCardToken={newCardToken}
          phoneNumber={phoneNumber}
        />
      </div>

      <section className={styles.historySection}>
        <BillingHistoryTable
          history={history}
          total={historyTotal}
          page={historyPage}
          pageSize={historyPageSize}
          loading={isHistoryLoading}
          currentPlanName={plan.plan.name}
          currentPlanPrice={plan.plan.price}
          noTopMargin
          compact
          onPageChange={setHistoryPage}
          onPageSizeChange={(size) => {
            setHistoryPageSize(size);
            setHistoryPage(1);
          }}
        />
      </section>

      <AddPaymentMethodModal
        open={addPaymentModalOpen}
        onCancel={() => setAddPaymentModalOpen(false)}
        onCardAdded={handleCardAdded}
        onStripeCardAdded={handleStripeCardAdded}
      />
    </div>
  );
}

export default PaymentDetails;
