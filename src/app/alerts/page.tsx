import { desc, eq, inArray } from "drizzle-orm";
import { db } from "@/db";
import { alerts } from "@/db/schema";
import { getOwner } from "@/lib/owner";
import { getStocks } from "@/lib/market";
import { price } from "@/lib/format";
import { AlertForm } from "@/components/Forms";
import AutoRefresh from "@/components/AutoRefresh";
import { removeAlert } from "../actions";

export const dynamic = "force-dynamic";
export const metadata = { title: "التنبيهات" };

export default async function Page({ searchParams }: { searchParams: Promise<{ symbol?: string }> }) {
  const { symbol = "" } = await searchParams;
  const owner = await getOwner();
  const [rows, stocks] = await Promise.all([
    owner ? db.select().from(alerts).where(eq(alerts.owner, owner)).orderBy(desc(alerts.createdAt)) : Promise.resolve([]),
    getStocks(),
  ]);
  const map = new Map(stocks.map((s) => [s.symbol, s.close]));
  const hit = rows.filter((a) => {
    const p = map.get(a.symbol);
    return !a.triggeredAt && p !== undefined && (a.direction === "above" ? p >= a.price : p <= a.price);
  }).map((a) => a.id);
  if (hit.length) await db.update(alerts).set({ triggeredAt: new Date() }).where(inArray(alerts.id, hit));
  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-black">🔔 تنبيهات الأسعار</h1>
      <p className="text-sm text-slate-400">يتم فحص التنبيهات أثناء فتح هذه الصفحة (تتحدث كل دقيقة).</p>
      <AlertForm symbol={symbol} />
      {rows.map((a) => {
        const done = a.triggeredAt || hit.includes(a.id);
        return (
          <div key={a.id} className={`card flex items-center justify-between gap-3 ${done ? "!border-emerald-400" : ""}`}>
            <div><b>{a.symbol}</b> {a.direction === "above" ? "أعلى من" : "أقل من"} {price(a.price)}<p className="text-sm text-slate-400">السعر الحالي {price(map.get(a.symbol))}</p></div>
            <div className="flex items-center gap-4">
              <span className={done ? "text-emerald-400" : "text-amber-300"}>{done ? "✅ تحقق" : "⏳ قيد المتابعة"}</span>
              <form action={removeAlert}><input type="hidden" name="id" value={a.id} /><button className="text-sm text-rose-400">حذف</button></form>
            </div>
          </div>
        );
      })}
      {!rows.length && <p className="card text-center text-slate-400">لا توجد تنبيهات بعد.</p>}
      <AutoRefresh />
    </div>
  );
}
