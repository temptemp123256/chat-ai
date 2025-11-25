/* eslint-disable @typescript-eslint/no-explicit-any */
import { db } from "../../config/firebase.js";

export type LocalPlan = {
  id: string; // firestore doc id
  name: string;
  priceCents: number;
  frequency: 30 | 90 | 360;
  paymobPlanId: number;
  active: boolean;
  createdAt: number;
};

const col = db.collection("subscriptionPlans");

export async function savePlan(plan: Omit<LocalPlan, "id" | "createdAt">) {
  const ref = await col.add({ ...plan, createdAt: Date.now() });
  return { id: ref.id, ...(plan as any) } as LocalPlan;
}

export async function listLocalPlans() {
  const snap = await col.where("active", "==", true).get();
  return snap.docs.map((d) => ({ id: d.id, ...d.data() } as LocalPlan));
}

export async function getLocalPlanById(id: string) {
  const doc = await col.doc(id).get();
  if (!doc.exists) return null;
  return { id: doc.id, ...doc.data() } as LocalPlan;
}
