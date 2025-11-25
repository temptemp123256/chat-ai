import { Request, Response } from "express";
import { calcHmacFromKeys, safeEqual } from "../../paymob/hmac.js";
import * as SubsRepo from "../subscriptions/subs.repo.js";
import * as PlansRepo from "../plans/plans.repo.js";

export async function paymobSubscriptionWebhook(req: Request, res: Response) {
  const secret = process.env.PAYMOB_HMAC_SECRET!;
  const receivedHmac = String(req.query.hmac || req.body?.hmac || "");

  const root = req.body?.body || req.body?.payload || req.body;

  // console.log("Paymob webhook root:", root);
  // console.log("Paymob webhook HMAC:", receivedHmac);

  const keysInOrder = [
    "amount_cents",
    "created_at",
    "currency",
    "error_occured",
    "has_parent_transaction",
    "obj.id",
    "integration_id",
    "is_3d_secure",
    "is_auth",
    "is_capture",
    "is_refunded",
    "is_standalone_payment",
    "is_voided",
    "order.id",
    "owner",
    "pending",
    "source_data.pan",
    "source_data.sub_type",
    "source_data.type",
    "success",
  ];

  if (receivedHmac) {
    const computed = calcHmacFromKeys(root, keysInOrder, secret);
    // console.log("Computed HMAC:", computed);
    if (!safeEqual(computed, receivedHmac)) {
      console.warn("Invalid HMAC", { receivedHmac, computed });
      return res.status(401).json({ message: "Invalid HMAC" });
    }
  }

  console.log("✅ HMAC OK");

  // const txObj = root.obj;

  // const paymobSubscriptionId = Number(
  //   txObj.subscription_id || txObj.subscriptionv2_id || txObj.subscription?.id
  // );

  // console.log("Paymob subscription webhook received:", {
  //   paymobSubscriptionId,
  //   txObj,
  // });

  // const statusRaw =
  //   txObj.status || txObj.subscription_status || txObj.subscription?.status;

  // const status =
  //   statusRaw === "active"
  //     ? "active"
  //     : statusRaw === "paused"
  //     ? "paused"
  //     : statusRaw === "canceled"
  //     ? "canceled"
  //     : txObj.success === true
  //     ? "active"
  //     : txObj.success === false
  //     ? "failed"
  //     : "pending";

  // const endsAt =
  //   txObj.ends_at || txObj.subscription?.ends_at
  //     ? new Date(txObj.ends_at || txObj.subscription?.ends_at).getTime()
  //     : undefined;

  // if (paymobSubscriptionId) {
  //   await SubsRepo.upsertSubscriptionByPaymobId(paymobSubscriptionId, {
  //     status,
  //     currentPeriodEnd: endsAt,
  //     // eslint-disable-next-line @typescript-eslint/no-explicit-any
  //   } as any);
  // }

  const txObj = root.obj;
  if (!txObj) return res.status(400).json({ message: "Invalid webhook shape" });

  // ✅ this is YOUR special_reference coming back from Paymob
  const specialRef = txObj.order?.merchant_order_id;
  if (!specialRef) {
    return res.status(400).json({ message: "Missing merchant_order_id" });
  }

  // Find the pending local sub
  const localSub = await SubsRepo.getBySpecialRef(specialRef);
  if (!localSub) {
    return res.status(404).json({ message: "Pending subscription not found" });
  }

  // ✅ compute status from transaction
  const status =
    txObj.success === true
      ? "active"
      : txObj.success === false
      ? "failed"
      : "pending";

  // ✅ compute endsAt locally using your plan frequency
  const plan = await PlansRepo.getLocalPlanById(localSub.planId);
  const now = Date.now();
  const endsAt =
    status === "active"
      ? now + plan.frequency * 24 * 60 * 60 * 1000
      : undefined;

  await SubsRepo.updateBySpecialRef(specialRef, {
    status,
    currentPeriodEnd: endsAt,
    lastTransactionId: txObj.id,
    updatedAt: now,
  });

  return res.json({ ok: true });
}
