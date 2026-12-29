"use server";
import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db } from "@/db";
import { alerts, holdings } from "@/db/schema";
import { getStock } from "@/lib/market";
import { ensureOwner, getOwner } from "@/lib/owner";

export type FormState = { error?: string; ok?: string };

export async function addHolding(_: FormState, f: FormData): Promise<FormState> {
  const stock = await getStock(String(f.get("symbol") ?? "").trim());
  const quantity = Number(f.get("quantity"));
  const buyPrice = Number(f.get("price"));
  if (!stock) return { error: "رمز السهم غير موجود" };
  if (!(quantity > 0 && buyPrice > 0 && quantity < 1e10 && buyPrice < 1e7)) return { error: "أدخل كمية وسعر صحيحين" };
  await db.insert(holdings).values({ owner: await ensureOwner(), symbol: stock.symbol, quantity, buyPrice });
  revalidatePath("/portfolio");
  return { ok: `تمت إضافة ${stock.symbol}` };
}

export async function addAlert(_: FormState, f: FormData): Promise<FormState> {
  const stock = await getStock(String(f.get("symbol") ?? "").trim());
  const target = Number(f.get("price"));
  const direction = f.get("direction") === "below" ? "below" : "above";
  if (!stock) return { error: "رمز السهم غير موجود" };
  if (!(target > 0 && target < 1e7)) return { error: "أدخل سعر صحيح" };
  await db.insert(alerts).values({ owner: await ensureOwner(), symbol: stock.symbol, price: target, direction });
  revalidatePath("/alerts");
  return { ok: `تم إنشاء تنبيه على ${stock.symbol}` };
}

export async function removeHolding(f: FormData) {
  const owner = await getOwner();
  if (!owner) return;
  await db.delete(holdings).where(and(eq(holdings.id, Number(f.get("id"))), eq(holdings.owner, owner)));
  revalidatePath("/portfolio");
}

export async function removeAlert(f: FormData) {
  const owner = await getOwner();
  if (!owner) return;
  await db.delete(alerts).where(and(eq(alerts.id, Number(f.get("id"))), eq(alerts.owner, owner)));
  revalidatePath("/alerts");
}
