/* eslint-disable @typescript-eslint/no-explicit-any */
export type PaymobAuthResponse = { token: string };

export type PaymobPlanCreateRequest = {
  frequency: 7 | 15 | 30 | 90 | 180 | 360;
  name: string;
  reminder_days?: number | null;
  retrial_days?: number | null;
  plan_type: "rent";
  number_of_deductions?: number | null;
  amount_cents: number;
  use_transaction_amount: boolean;
  is_active: boolean;
  integration: number;
  webhook_url: string;
};

export type PaymobPlan = PaymobPlanCreateRequest & {
  id: number;
  created_at: string;
  updated_at: string;
  fee?: any;
};

export type PaymobIntentionRequest = {
  amount: number;
  currency: "EGP";
  payment_methods: number[];
  subscription_plan_id: number;
  subscription_start_date?: string;
  items: Array<{
    name: string;
    amount: number;
    description?: string;
    quantity: number;
  }>;
  billing_data: {
    first_name: string;
    last_name: string;
    phone_number: string;
    email: string;
    apartment?: string;
    street?: string;
    building?: string;
    city?: string;
    country?: string;
    floor?: string;
    state?: string;
  };
  special_reference: string;
  subscriptionv2_id?: number | null;
};

export type PaymobIntentionResponse = Record<string, any>;
export type PaymobWebhookPayload = Record<string, any>;
