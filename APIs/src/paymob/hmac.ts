/* eslint-disable @typescript-eslint/no-explicit-any */
import crypto from "crypto";

function getByPath(o: any, path: string) {
  return path.split(".").reduce((acc, k) => acc?.[k], o);
}

export function calcHmacFromKeys(root: any, keys: string[], secret: string) {
  const parts = keys.map((key) => {
    // 1) first try from root (for obj.id etc.)
    let v = getByPath(root, key);

    // 2) if not found, fallback to root.obj (for integration_id, order.id, etc.)
    if (v === undefined && root?.obj) {
      v = getByPath(root.obj, key);
    }

    // 3) Paymob uses empty string for null/undefined
    if (v === undefined || v === null) return "";

    // 4) Paymob uses lowercase true/false
    if (typeof v === "boolean") return v ? "true" : "false";

    // 5) everything else as string
    return String(v);
  });

  const concatenated = parts.join("");

  return crypto.createHmac("sha512", secret).update(concatenated).digest("hex");
}

export function safeEqual(a: string, b: string) {
  const aa = Buffer.from(a, "hex");
  const bb = Buffer.from(b, "hex");
  return aa.length === bb.length && crypto.timingSafeEqual(aa, bb);
}
