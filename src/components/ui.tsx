import Link from "next/link";
import type { Stock } from "@/lib/market";
import type { Verdict } from "@/lib/analysis";
import { pct, price, tone } from "@/lib/format";

export function Badge({ v }: { v: Verdict }) {
  const c = v === "صاعد" ? "bg-emerald-500/15 text-emerald-300" : v === "هابط" ? "bg-rose-500/15 text-rose-300" : "bg-amber-500/15 text-amber-300";
  return <span className={`rounded-full px-3 py-1 text-xs font-bold ${c}`}>{v}</span>;
}

export function StockRows({ title, stocks }: { title: string; stocks: Stock[] }) {
  return (
    <section className="card">
      <h2 className="mb-3 font-bold">{title}</h2>
      {stocks.map((s) => (
        <Link key={s.symbol} href={`/stocks/${s.symbol}`} className="flex items-center justify-between gap-3 border-t border-white/5 py-2.5 hover:bg-white/5">
          <div className="min-w-0"><div className="font-bold">{s.symbol}</div><div className="truncate text-xs text-slate-400">{s.name}</div></div>
          <div className="text-left" dir="ltr"><div>{price(s.close)}</div><div className={`text-xs ${tone(s.change)}`}>{pct(s.change)}</div></div>
        </Link>
      ))}
    </section>
  );
}

export function Unavailable() {
  return <div className="card text-center text-amber-300">تعذّر تحميل بيانات السوق حاليًا. حدّث الصفحة بعد لحظات.</div>;
}
