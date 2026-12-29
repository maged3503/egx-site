import Link from "next/link";
import Chat from "@/components/Chat";
import TerminalChart from "@/components/TerminalChart";
import TerminalList from "@/components/TerminalList";
import { Badge, Unavailable } from "@/components/ui";
import { getHistory, getIndices, getStocks } from "@/lib/market";
import { analyze } from "@/lib/analysis";
import { compact, pct, price, tone } from "@/lib/format";

export const dynamic = "force-dynamic";
export const metadata = { title: "المنصة اللحظية" };

export default async function Page({ searchParams }: { searchParams: Promise<{ symbol?: string }> }) {
  const { symbol } = await searchParams;
  const [stocks, indices] = await Promise.all([getStocks(), getIndices()]);
  if (!stocks.length) return <Unavailable />;
  const byValue = [...stocks].sort((a, b) => b.value - a.value);
  const s = stocks.find((x) => x.symbol === symbol?.toUpperCase()) ?? byValue[0];
  const candles = await getHistory(s.symbol);
  const a = analyze(s);
  const tape = [
    ...indices.map((i) => ({ t: i.name, v: `${price(i.value)} (${pct(i.change)})`, c: i.change })),
    ...byValue.slice(0, 15).map((x) => ({ t: x.symbol, v: `${price(x.close)} (${pct(x.change)})`, c: x.change })),
  ];
  const stats = [["الافتتاح", price(s.open)], ["أعلى اليوم", price(s.high)], ["أدنى اليوم", price(s.low)], ["قيمة التداول", compact(s.value)]];
  return (
    <div className="space-y-4">
      <div dir="ltr" className="overflow-hidden rounded-xl border border-white/10 bg-slate-900/70 py-2">
        <div className="animate-ticker flex w-max gap-8 px-4 text-sm">
          {[...tape, ...tape].map((x, i) => (<span key={i} className="whitespace-nowrap"><b>{x.t}</b> <span className={tone(x.c)}>{x.v}</span></span>))}
        </div>
      </div>
      <div className="grid gap-4 xl:grid-cols-[280px_minmax(0,1fr)_330px]">
        <TerminalList rows={stocks.map(({ symbol, name, close, change }) => ({ symbol, name, close, change }))} active={s.symbol} />
        <div className="min-w-0 space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div><h1 className="text-xl font-black">{s.symbol} <Badge v={a.verdict} /></h1><p className="text-sm text-slate-400">{s.name}</p></div>
            <div className="text-left"><div className="text-2xl font-black">{price(s.close)} <span className="text-xs text-slate-400">ج.م</span></div><div dir="ltr" className={tone(s.change)}>{pct(s.change)}</div></div>
          </div>
          {candles.length > 30 ? <TerminalChart candles={candles} /> : <div className="card text-slate-400">البيانات التاريخية غير كافية لرسم الشارت.</div>}
          <div className="grid grid-cols-2 gap-2 md:grid-cols-4">
            {stats.map(([l, v]) => <div key={l} className="card !p-3"><div className="text-xs text-slate-400">{l}</div><div className="font-bold">{v}</div></div>)}
          </div>
        </div>
        <div className="min-w-0 space-y-4">
          <section className="card text-sm">
            <div className="mb-2 flex items-center justify-between"><h2 className="font-bold">الخلاصة الفنية</h2><Badge v={a.verdict} /></div>
            <div className="mb-2 h-2 rounded-full bg-slate-700"><div className="h-2 rounded-full bg-emerald-500" style={{ width: `${a.score}%` }} /></div>
            {[["الدعم", a.supports.map(price).join(" / ") || "—", ""], ["المقاومة", a.resistances.map(price).join(" / ") || "—", ""], ["هدف أول", price(a.targets[0]), "text-emerald-400"], ["وقف الخسارة", price(a.stop), "text-rose-400"]].map(([l, v, c]) => (
              <div key={l as string} className="flex justify-between py-1"><span className="text-slate-400">{l}</span><b className={c as string}>{v}</b></div>
            ))}
            <Link href={`/stocks/${s.symbol}`} className="mt-2 block text-center text-emerald-300 underline">التحليل الكامل</Link>
          </section>
          <Chat />
        </div>
      </div>
    </div>
  );
}
