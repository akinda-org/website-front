import { App, Spin } from "antd";
import { useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { usePricingPlans } from "../../../api/services/pricing-plan.hooks";
import { Paths, PathGenerators } from "../../../router/paths";

function Subscribe() {
  const { message } = App.useApp();
  const navigate = useNavigate();
  const { planType } = useParams<{ planType: string }>();
  const { data: pricingPlansData, isLoading } = usePricingPlans();

  useEffect(() => {
    if (!planType) {
      message.error("Invalid subscription link");
      navigate(Paths.HOME);
      return;
    }

    if (!isLoading && pricingPlansData) {
      // Find plan by name (case-insensitive, partial match)
      const planTypeLower = planType.toLowerCase().trim();
      const matchingPlan = pricingPlansData.find((planData) => {
        if (!planData.plan.activated) return false;
        
        const planName = planData.plan.name.toLowerCase().trim();
        // Check for exact match or if planType is contained in plan name
        return (
          planName === planTypeLower ||
          planName.includes(planTypeLower) ||
          planTypeLower.includes(planName.split(" ")[0]) // Match first word of plan name
        );
      });

      if (matchingPlan) {
        // Navigate to payment details with plan ID
        navigate(PathGenerators.PAYMENT_DETAILS(matchingPlan.plan.id), {
          replace: true,
        });
      } else {
        message.error(`Plan "${planType}" not found or is not available`);
        navigate(Paths.SUBSCRIPTIONS);
      }
    }
  }, [planType, pricingPlansData, isLoading, navigate, message]);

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

export default Subscribe;

