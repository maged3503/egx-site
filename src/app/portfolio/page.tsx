import Link from "next/link";
import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { holdings } from "@/db/schema";
import { getOwner } from "@/lib/owner";
import { getStocks } from "@/lib/market";
import { analyze } from "@/lib/analysis";
import { pct, price, tone } from "@/lib/format";
import { HoldingForm } from "@/components/Forms";
import { Badge } from "@/components/ui";
import { removeHolding } from "../actions";

export const dynamic = "force-dynamic";
export const metadata = { title: "محفظتي" };

export default async function Page({ searchParams }: { searchParams: Promise<{ symbol?: string }> }) {
  const { symbol = "" } = await searchParams;
  const owner = await getOwner();
  const [rows, stocks] = await Promise.all([
    owner ? db.select().from(holdings).where(eq(holdings.owner, owner)).orderBy(desc(holdings.createdAt)) : Promise.resolve([]),
    getStocks(),
  ]);
  const map = new Map(stocks.map((s) => [s.symbol, s]));
  const items = rows.map((h) => {
    const s = map.get(h.symbol);
    const value = (s?.close ?? h.buyPrice) * h.quantity;
    const cost = h.buyPrice * h.quantity;
    return { h, s, value, cost, pl: value - cost, a: s ? analyze(s) : null };
  });
  const value = items.reduce((t, i) => t + i.value, 0);
  const cost = items.reduce((t, i) => t + i.cost, 0);
  const bySymbol = new Map<string, number>();
  items.forEach((i) => bySymbol.set(i.h.symbol, (bySymbol.get(i.h.symbol) ?? 0) + i.value));
  const top = [...bySymbol].sort((a, b) => b[1] - a[1])[0];
  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-black">💼 محفظتي</h1>
      <HoldingForm symbol={symbol} />
      {items.length > 0 && (
        <div className="grid gap-3 sm:grid-cols-3">
          <div className="card">القيمة الحالية<div className="text-2xl font-black">{price(value)}</div></div>
          <div className="card">التكلفة<div className="text-2xl font-black">{price(cost)}</div></div>
          <div className="card">الربح / الخسارة<div className={`text-2xl font-black ${tone(value - cost)}`}>{price(value - cost)} <span className="text-sm" dir="ltr">{pct(((value - cost) / cost) * 100)}</span></div></div>
        </div>
      )}
      {top && top[1] / value > 0.4 && <p className="card text-amber-300">⚠️ تركيز عالي: {top[0]} يمثل {((top[1] / value) * 100).toFixed(0)}% من المحفظة.</p>}
      {items.map(({ h, s, pl, cost, a }) => (
        <div key={h.id} className="card flex flex-wrap items-center justify-between gap-3">
          <div><Link href={`/stocks/${h.symbol}`} className="font-bold text-emerald-300">{h.symbol}</Link> {a && <Badge v={a.verdict} />}
            <p className="text-sm text-slate-400">{h.quantity} سهم × {price(h.buyPrice)} · الحالي {price(s?.close)}</p>
            {a && <p className="text-xs text-slate-500">وقف استرشادي {price(a.stop)} · هدف أول {price(a.targets[0])}</p>}</div>
          <div className="flex items-center gap-4">
            {s ? <b className={tone(pl)}>{price(pl)} <span dir="ltr">({pct((pl / cost) * 100)})</span></b> : <span className="text-amber-300">السعر غير متاح</span>}
            <form action={removeHolding}><input type="hidden" name="id" value={h.id} /><button className="text-sm text-rose-400">حذف</button></form>
          </div>
        </div>
      ))}
      {!items.length && <p className="card text-center text-slate-400">محفظتك فاضية. أضف أول سهم من الفورم.</p>}
      <p className="text-xs text-slate-500">المحفظة للمتابعة فقط ومرتبطة بهذا المتصفح.</p>
    </div>
  );
}
