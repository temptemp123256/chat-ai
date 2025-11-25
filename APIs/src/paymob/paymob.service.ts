import { paymobHttp } from "./paymob.client.js";
import {
  PaymobAuthResponse,
  PaymobPlanCreateRequest,
  PaymobPlan,
  PaymobIntentionRequest,
  PaymobIntentionResponse,
} from "./paymob.types.js";

let cachedToken: string | null = null;
let tokenFetchedAt = 0;
const TOKEN_TTL_MS = 55 * 60 * 1000; // ~55min safe cache

export async function getPaymobToken(): Promise<string> {
  const now = Date.now();
  if (cachedToken && now - tokenFetchedAt < TOKEN_TTL_MS) {
    return cachedToken;
  }

  const apiKey = process.env.PAYMOB_API_KEY!;
  const res = await paymobHttp.post<PaymobAuthResponse>("/api/auth/tokens", {
    api_key: apiKey,
  });

  cachedToken = res.data.token;
  tokenFetchedAt = now;
  return cachedToken!;
}

export async function createSubscriptionPlan(
  body: Omit<PaymobPlanCreateRequest, "integration" | "webhook_url">
): Promise<PaymobPlan> {
  const token = await getPaymobToken();
  const motoIntegration = Number(process.env.PAYMOB_MOTO_INT_ID);
  const webhookUrl = process.env.PAYMOB_WEBHOOK_URL!;

  try {
    const res = await paymobHttp.post<PaymobPlan>(
      "/api/acceptance/subscription-plans",
      {
        ...body,
        integration: motoIntegration,
        webhook_url: webhookUrl,
        plan_type: "rent",
        is_active: true,
      },
      { headers: { Authorization: `Bearer ${token}` } }
    );

    return res.data;
  } catch (err) {
    console.error("PAYMOB CREATE PLAN ERROR:", {
      status: err?.response?.status,
      data: err?.response?.data,
      sentBody: {
        ...body,
        integration: motoIntegration,
        webhook_url: webhookUrl,
      },
    });

    throw err;
  }
}

export async function listSubscriptionPlans(): Promise<PaymobPlan[]> {
  const token = await getPaymobToken();
  const res = await paymobHttp.get<PaymobPlan[]>(
    "/api/acceptance/subscription-plans",
    { headers: { Authorization: `Bearer ${token}` } }
  );
  return res.data;
}

export async function createIntention(
  payload: PaymobIntentionRequest
): Promise<PaymobIntentionResponse> {
  // Intention endpoint uses "Token <secret>" header per Paymob unified checkout
  const secret = process.env.PAYMOB_API_SECRET_KEY!;
  const res = await paymobHttp.post<PaymobIntentionResponse>(
    "/v1/intention/",
    payload,
    { headers: { Authorization: `Token ${secret}` } }
  );
  return res.data;
}

export async function suspendSubscription(subscriptionId: number) {
  const token = await getPaymobToken();
  await paymobHttp.post(
    `/api/acceptance/subscriptions/${subscriptionId}/suspend`,
    {},
    { headers: { Authorization: `Bearer ${token}` } }
  );
}

export async function resumeSubscription(subscriptionId: number) {
  const token = await getPaymobToken();
  await paymobHttp.post(
    `/api/acceptance/subscriptions/${subscriptionId}/resume`,
    {},
    { headers: { Authorization: `Bearer ${token}` } }
  );
}

export async function cancelSubscription(subscriptionId: number) {
  const token = await getPaymobToken();
  await paymobHttp.post(
    `/api/acceptance/subscriptions/${subscriptionId}/cancel`,
    {},
    { headers: { Authorization: `Bearer ${token}` } }
  );
}

export async function getSubscriptionDetails(subscriptionId: number) {
  const token = await getPaymobToken();
  const res = await paymobHttp.get(
    `/api/acceptance/subscriptions/${subscriptionId}`,
    { headers: { Authorization: `Bearer ${token}` } }
  );
  return res.data;
}
