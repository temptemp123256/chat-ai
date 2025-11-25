/* eslint-disable @typescript-eslint/no-explicit-any */
import { Request, Response } from "express";
import { z } from "zod";
import * as PlansRepo from "../plans/plans.repo.js";
import * as SubsRepo from "./subs.repo.js";
import * as Paymob from "../../paymob/paymob.service.js";

const createIntentionSchema = z.object({
  planId: z.string(),
  userId: z.string(), // from your auth middleware ideally
  firstName: z.string(),
  lastName: z.string(),
  phone: z.string(),
  email: z.string().email(),
});

export async function createSubscriptionIntention(req: Request, res: Response) {
  const data = createIntentionSchema.parse(req.body);

  const plan = await PlansRepo.getLocalPlanById(data.planId);
  if (!plan) return res.status(404).json({ message: "Plan not found" });

  const cardIntegration = Number(process.env.PAYMOB_CARD_INT_ID);

  const specialRef = `${data.userId}_${Date.now()}`;

  const intention = await Paymob.createIntention({
    amount: plan.priceCents,
    currency: "EGP",
    payment_methods: [cardIntegration],
    subscription_plan_id: plan.paymobPlanId,
    items: [
      {
        name: plan.name,
        amount: plan.priceCents,
        description: `Subscription to ${plan.name}`,
        quantity: 1,
      },
    ],
    billing_data: {
      first_name: data.firstName,
      last_name: data.lastName,
      phone_number: data.phone,
      email: data.email,
      apartment: "NA",
      street: "NA",
      building: "NA",
      city: "NA",
      country: "EG",
      floor: "NA",
      state: "NA",
    },
    special_reference: specialRef,
  });

  // Store a "pending" sub locally (I'll updated by webhook later)
  await SubsRepo.createPendingSubscription({
    specialRef,
    userId: data.userId,
    planId: plan.id,
    paymobPlanId: plan.paymobPlanId,
    status: "pending",
    createdAt: Date.now(),
  } as any);

  res.json({
    raw: intention,
    clientSecret: intention.client_secret || intention.clientSecret,
  });
}

export async function getMySubscription(req: Request, res: Response) {
  const userId = String(req.query.userId);
  const sub = await SubsRepo.getUserSubscription(userId);
  res.json(sub);
}

export async function suspend(req: Request, res: Response) {
  const subscriptionId = Number(req.params.id);
  await Paymob.suspendSubscription(subscriptionId);
  await SubsRepo.upsertSubscriptionByPaymobId(subscriptionId, {
    status: "paused",
  } as any);
  res.json({ ok: true });
}

export async function resume(req: Request, res: Response) {
  const subscriptionId = Number(req.params.id);
  await Paymob.resumeSubscription(subscriptionId);
  await SubsRepo.upsertSubscriptionByPaymobId(subscriptionId, {
    status: "active",
  } as any);
  res.json({ ok: true });
}

export async function cancel(req: Request, res: Response) {
  const subscriptionId = Number(req.params.id);
  await Paymob.cancelSubscription(subscriptionId);
  await SubsRepo.upsertSubscriptionByPaymobId(subscriptionId, {
    status: "canceled",
  } as any);
  res.json({ ok: true });
}
