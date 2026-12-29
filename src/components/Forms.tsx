"use client";
import { useActionState } from "react";
import { addAlert, addHolding, type FormState } from "@/app/actions";

export function HoldingForm({ symbol }: { symbol: string }) {
  const [state, action, pending] = useActionState<FormState, FormData>(addHolding, {});
  return (
    <form action={action} className="card grid gap-3 sm:grid-cols-4">
      <input name="symbol" required defaultValue={symbol} className="input uppercase" placeholder="رمز السهم (COMI)" />
      <input name="quantity" required type="number" step="any" min="0" className="input" placeholder="عدد الأسهم" />
      <input name="price" required type="number" step="any" min="0" className="input" placeholder="متوسط الشراء" />
      <button className="btn" disabled={pending}>{pending ? "…" : "إضافة"}</button>
      <p className={`text-sm sm:col-span-4 ${state.error ? "text-rose-400" : "text-emerald-400"}`}>{state.error ?? state.ok}</p>
    </form>
  );
}

export function AlertForm({ symbol }: { symbol: string }) {
  const [state, action, pending] = useActionState<FormState, FormData>(addAlert, {});
  return (
    <form action={action} className="card grid gap-3 sm:grid-cols-4">
      <input name="symbol" required defaultValue={symbol} className="input uppercase" placeholder="رمز السهم (COMI)" />
      <select name="direction" className="input"><option value="above">لما يوصل أو يعلى عن</option><option value="below">لما يوصل أو يقل عن</option></select>
      <input name="price" required type="number" step="any" min="0" className="input" placeholder="السعر" />
      <button className="btn" disabled={pending}>{pending ? "…" : "إنشاء تنبيه"}</button>
      <p className={`text-sm sm:col-span-4 ${state.error ? "text-rose-400" : "text-emerald-400"}`}>{state.error ?? state.ok}</p>
    </form>
  );
}
