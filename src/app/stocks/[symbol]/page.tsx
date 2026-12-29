import Link from "next/link";
import { notFound } from "next/navigation";
import Chart from "@/components/Chart";
import { Badge, Unavailable } from "@/components/ui";
import { getHistory, getStock, getStocks } from "@/lib/market";
import { analyze } from "@/lib/analysis";
import { compact, pct, price, tone } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function Page({ params }: { params: Promise<{ symbol: string }> }) {
  const { symbol } = await params;
  const s = await getStock(symbol);
  if (!s) {
    if (!(await getStocks()).length) return <Unavailable />;
    notFound();
  }
  const a = analyze(s);
  const candles = await getHistory(s.symbol);
  const stats = [
    ["الافتتاح", price(s.open)], ["أعلى اليوم", price(s.high)], ["أدنى اليوم", price(s.low)], ["حجم التداول", compact(s.volume)],
    ["قيمة التداول", compact(s.value)], ["القيمة السوقية", compact(s.marketCap)], ["مضاعف الربحية", s.pe?.toFixed(2) ?? "—"], ["مضاعف القيمة الدفترية", s.pb?.toFixed(2) ?? "—"],
    ["أعلى 52 أسبوع", price(s.high52)], ["أدنى 52 أسبوع", price(s.low52)],
  ];
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div><h1 className="text-2xl font-black">{s.symbol} <Badge v={a.verdict} /></h1><p className="text-slate-400">{s.name} · {s.sector}</p></div>
        <div className="text-left"><div className="text-3xl font-black">{price(s.close)} <span className="text-sm text-slate-400">ج.م</span></div><div dir="ltr" className={tone(s.change)}>{pct(s.change)}</div></div>
      </div>
      <div className="flex gap-2">
        <Link className="btn" href={`/alerts?symbol=${s.symbol}`}>🔔 تنبيه سعر</Link>
        <Link className="rounded-xl border border-white/15 px-5 py-2.5 font-bold" href={`/portfolio?symbol=${s.symbol}`}>+ للمحفظة</Link>
      </div>
      {candles.length ? <Chart candles={candles} /> : <div className="card text-slate-400">الرسم البياني التاريخي غير متاح لهذا السهم.</div>}
      <div className="grid gap-4 md:grid-cols-2">
        <section className="card">
          <h2 className="mb-3 font-bold">🧠 الخلاصة الفنية — قوة {a.score}%</h2>
          <div className="mb-4 h-2 rounded-full bg-slate-700"><div className="h-2 rounded-full bg-emerald-500" style={{ width: `${a.score}%` }} /></div>
          {a.points.map((p) => (
            <div key={p.label} className="flex justify-between gap-3 border-t border-white/5 py-2 text-sm">
              <span className="text-slate-400">{p.label}</span><span className={tone(p.tone)}>{p.text}</span>
            </div>
          ))}
        </section>
        <section className="card">
          <h2 className="mb-3 font-bold">🎯 سيناريو استرشادي (آلي)</h2>
          {[["سعر المرجع", a.entry, ""], ["الهدف الأول", a.targets[0], "text-emerald-400"], ["الهدف الثاني", a.targets[1], "text-emerald-400"], ["الهدف الثالث", a.targets[2], "text-emerald-400"], ["وقف الخسارة", a.stop, "text-rose-400"]].map(([l, v, c]) => (
            <div key={l as string} className="flex justify-between border-t border-white/5 py-2 text-sm"><span>{l}</span><b className={c as string}>{price(v as number)}</b></div>
          ))}
          <p className="mt-3 text-sm text-slate-400">الدعوم: {a.supports.map(price).join(" / ") || "—"}<br />المقاومات: {a.resistances.map(price).join(" / ") || "—"}</p>
          {a.verdict !== "صاعد" && <p className="mt-2 text-sm text-amber-300">الاتجاه غير مؤكد للصعود؛ الأفضل انتظار تأكيد قبل أي دخول.</p>}
        </section>
      </div>
      <section className="grid grid-cols-2 gap-3 md:grid-cols-5">
        {stats.map(([l, v]) => <div key={l} className="card !p-3"><div className="text-xs text-slate-400">{l}</div><div className="font-bold">{v}</div></div>)}
      </section>
    </div>
  );
}
