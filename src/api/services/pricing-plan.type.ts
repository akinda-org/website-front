export interface PricingPlanFeature {
  id: number;
  pricing_plan_id: number;
  feature_id: number;
  feature_key: string;
  feature_title: string;
  feature_subtitle: string;
  feature_description: string;
  category: string;
  type: string;
  value: string;
  order: number;
  created_at: string;
  updated_at: string;
}

export interface PricingPlan {
  id: number;
  name: string;
  price: number;
  duration: number;
  link: string;
  popular: boolean;
  activated: boolean;
  position: number;
  created_at: string;
  updated_at: string;
  price_uzs: number;
  user_activated?: boolean;
}

export interface PricingPlanWithFeatures {
  plan: PricingPlan;
  feature_list?: PricingPlanFeature[];
}

export interface CreatePricingPlanRequest {
  name: string;
  price: number;
  duration: number;
  link: string;
  popular: boolean;
  activated: boolean;
}

export interface UpdatePricingPlanRequest {
  name?: string;
  price?: number;
  duration?: number;
  link?: string;
  popular?: boolean;
  activated?: boolean;
}

export interface UpdatePricingPlanPositionRequest {
  position: number;
}

export interface UpdatePricingPlanFeaturesRequest {
  feature_list: Array<{
    id: number;
    value: string;
  }>;
}

export interface Feature {
  id: string;
  key: string;
  name: string;
  description: string;
  category: string;
  type: number;
  default_value: string;
  order: number;
  active: boolean;
  created_at: string;
  updated_at: string;
}

export interface CreateFeatureRequest {
  key: string;
  name: string;
  description: string;
  category: string;
  type: string;
  default_value: string;
  order?: number;
}

export interface UpdateFeatureRequest {
  name?: string;
  description?: string;
  default_value?: string;
  active?: boolean;
}

export interface UpdateFeatureOrderRequest {
  order: number;
}

export interface BuyPricingPlanRequest {
  card_id?: string;
  card_token?: string;
  phone_number?: string;
  pricing_plan_id: number;
}

export interface AssignPricingPlanRequest {
  pricing_plan_id: number;
  user_id: string;
}

export interface CancelPricingPlanRequest {
  user_id: string;
}

// Pricing Plan History Types
export interface PricingPlanHistoryItem {
  id: number;
  user_id: string;
  pricing_plan_id: number;
  pricing_plan_name: string;
  previous_pricing_plan_id: number;
  previous_pricing_plan_name: string;
  action: string;
  is_active: boolean;
  created_at: string;
}

export interface GetPricingPlanHistoryQuery {
  user_id?: string;
  page?: number;
  limit?: number;
}

export interface PricingPlanHistoryResponse {
  data: {
    history: PricingPlanHistoryItem[];
    page: number;
    limit: number;
    total: number;
  };
  error: string;
  message: string;
  success: boolean;
}

