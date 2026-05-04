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
}

export interface GetPromocodesQuery {
  page?: number;
  limit?: number;
  filter?: string;
}

export interface GetPromocodesResponse {
  success: boolean;
  data: {
    promo_codes: Promocode[];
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
  title?: string;
  description?: string;
  applies_to?: string[];
  valid_from?: string | null;
  valid_until?: string | null;
  plan?: string | null;
  used_count?: number;
  start_date?: string | null;
  end_date?: string | null;
  pricing_plan_ids?: number[];
}

export interface GetPromocodeDetailResponse {
  success: boolean;
  data: PromocodeDetail;
}

export interface PromocodeUsageUser {
  id: string;
  name: string;
  email: string;
  avatar?: string | null;
}

export interface PromocodeUsage {
  id: string;
  user: PromocodeUsageUser;
  plan_name: string;
  billing_period: string;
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
    valid: boolean;
    discount_amount?: number;
    discount_value?: number;
    type?: string;
    message?: string;
  };
}
