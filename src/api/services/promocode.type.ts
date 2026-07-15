export interface Promocode {
  id: string;
  code: string;
  type: string;
  discount_value: number;
  billing_cycles: number;
  usage_limit: number | null;
  is_active: boolean;
  status: string;
  created_at: string;
  updated_at: string;
  start_date: string;
  end_date: string;
  title: string;
  used_count?: number;
  usage_count?: number;
}

export interface GetPromocodesQuery {
  page?: number;
  limit?: number;
  filter?: string;
}

export interface GetPromocodesResponse {
  success: boolean;
  data: Promocode[];
  pagination: {
    total: number;
    page: number;
    limit: number;
  };
}

export interface GetPromocodeResponse {
  success: boolean;
  data: PromocodeDetail;
}

export interface CreatePromocodeRequest {
  code: string;
  type: string;
  discount_value: number;
  billing_cycles: number;
  usage_limit: number | null;
  is_active: boolean;
  title?: string;
  start_date?: string | null;
  end_date?: string | null;
  pricing_plan_ids?: number[];
}

export interface CreatePromocodeResponse {
  success: boolean;
  data: Promocode;
}

export interface UpdatePromocodeRequest {
  code?: string;
  type?: string;
  discount_value?: number;
  billing_cycles?: number;
  usage_limit?: number | null;
  is_active?: boolean;
  title?: string;
  start_date?: string | null;
  end_date?: string | null;
  pricing_plan_ids?: number[];
}

export interface UpdatePromocodeResponse {
  success: boolean;
  data: Promocode;
}

export interface PromocodeDetail extends Promocode {
  description?: string;
  applies_to?: string[];
  valid_from?: string | null;
  valid_until?: string | null;
  plan?: string | null;
  pricing_plan_ids?: number[];
}

export interface GetPromocodeDetailResponse {
  success: boolean;
  data: PromocodeDetail;
}

export interface PromocodeUsage {
  id: string;
  user_id: string;
  user_name: string;
  user_email: string;
  user_avatar?: string | null;
  pricing_plan_id: number;
  pricing_plan_name: string;
  plan_billing_period: string;
  used_at: string;
  discount_amount: number;
}

export interface GetPromocodesUsagesResponse {
  success: boolean;
  data: {
    usages: PromocodeUsage[];
    total: number;
    page: number;
    limit: number;
  };
}

export interface GetPromocodesUsagesQuery {
  page?: number;
  limit?: number;
}

export interface ValidatePromocodeRequest {
  code: string;
  pricing_plan_id: number;
}

export interface ValidatePromocodeResponse {
  success: boolean;
  data: {
    valid?: boolean;
    is_valid?: boolean;
    /** List price before the promo (when returned by validate). */
    original_price?: number;
    /** Price to charge after applying the promo (not the dollar amount off). */
    discounted_price?: number;
    discount_value?: number;
    type?: string;
    message?: string;
  };
}
