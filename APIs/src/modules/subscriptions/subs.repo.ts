/* eslint-disable @typescript-eslint/no-explicit-any */
import { db } from "../../config/firebase.js";

export type LocalSubscription = {
  id: string;
  userId: string;
  planId: string; // firestore plan doc id
  paymobSubscriptionId: number;
  status: "active" | "paused" | "canceled" | "pending" | "failed";
  currentPeriodEnd?: number;
  cardTokenIds?: number[];
  createdAt: number;
  updatedAt: number;
};

const col = db.collection("subscriptions");

export async function upsertSubscriptionByPaymobId(
  paymobSubscriptionId: number,
  patch: Partial<LocalSubscription>
) {
  const snap = await col
    .where("paymobSubscriptionId", "==", paymobSubscriptionId)
    .limit(1)
    .get();
  if (snap.empty) {
    const ref = await col.add({
      ...patch,
      paymobSubscriptionId,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    });
    return {
      id: ref.id,
      paymobSubscriptionId,
      ...(patch as any),
    } as LocalSubscription;
  }
  const doc = snap.docs[0];
  await doc.ref.update({ ...patch, updatedAt: Date.now() });
  return { id: doc.id, ...doc.data(), ...patch } as LocalSubscription;
}

export async function getUserSubscription(userId: string) {
  const snap = await col.where("userId", "==", userId).limit(1).get();
  if (snap.empty) return null;
  const d = snap.docs[0];
  return { id: d.id, ...d.data() } as LocalSubscription;
}

export async function createPendingSubscription(doc: {
  specialRef: string;
  userId: string;
  planId: string;
  paymobPlanId: number;
  status: "pending" | "active" | "paused" | "canceled" | "failed";
  createdAt: number;
}) {
  await col.doc(doc.specialRef).set(doc, { merge: true });
}

export async function getBySpecialRef(specialRef: string) {
  const snap = await col.doc(specialRef).get();
  return snap.exists ? (snap.data() as any) : null;
}

export async function updateBySpecialRef(
  specialRef: string,
  patch: Record<string, any>
) {
  await col.doc(specialRef).set(patch, { merge: true });
}
