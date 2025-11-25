/* eslint-disable @typescript-eslint/no-explicit-any */
import { Request, Response } from "express";
import { z } from "zod";
import * as Paymob from "../../paymob/paymob.service.js";
import * as Repo from "./plans.repo.js";

const createPlanSchema = z.object({
  name: z.string().min(2),
  priceCents: z.number().int().positive(),
  frequency: z.union([z.literal(30), z.literal(90), z.literal(360)]),
  useTransactionAmount: z.boolean().default(true),
});

export async function createPlan(req: Request, res: Response) {
  const data = createPlanSchema.parse(req.body);

  const paymobPlan = await Paymob.createSubscriptionPlan({
    frequency: data.frequency,
    name: data.name,
    amount_cents: data.priceCents,
    use_transaction_amount: data.useTransactionAmount,
    reminder_days: null,
    retrial_days: null,
    number_of_deductions: null,
    is_active: true,
    plan_type: "rent",
    // integration, webhook injected in service
  } as any);

  const localPlan = await Repo.savePlan({
    name: paymobPlan.name,
    priceCents: paymobPlan.amount_cents,
    frequency: paymobPlan.frequency as any,
    paymobPlanId: paymobPlan.id,
    active: paymobPlan.is_active,
  });

  res.status(201).json({ paymobPlan, localPlan });
}

export async function listPlans(req: Request, res: Response) {
  const plans = await Repo.listLocalPlans();
  res.json(plans);
}
