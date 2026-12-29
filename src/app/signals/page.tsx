import Link from "next/link";
import { getStocks } from "@/lib/market";
import { analyze, isOpportunity } from "@/lib/analysis";
import { price } from "@/lib/format";
import { Badge, StockRows, Unavailable } from "@/components/ui";

export const dynamic = "force-dynamic";
export const metadata = { title: "الإشارات والماسح" };

export default async function Page() {
  const stocks = await getStocks();
  if (!stocks.length) return <Unavailable />;
  const picks = stocks.filter(isOpportunity).map((s) => ({ s, a: analyze(s) })).sort((x, y) => y.a.score - x.a.score || y.s.value - x.s.value).slice(0, 12);
  const liquid = stocks.filter((s) => s.value > 1_000_000 && s.rsi !== null);
  return (
    <div className="space-y-6">
      <div><h1 className="text-2xl font-black">🎯 الإشارات والماسح الفني</h1>
        <p className="text-sm text-slate-400">الفلتر: سيولة أعلى من 2 مليون، السعر فوق متوسط 50، RSI بين 45 و70، وMACD إيجابي. ليست توصية.</p></div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {picks.map(({ s, a }) => (
          <Link key={s.symbol} href={`/stocks/${s.symbol}`} className="card hover:border-emerald-400/50">
            <div className="flex justify-between"><b className="text-lg">{s.symbol}</b><Badge v={a.verdict} /></div>
            <p className="truncate text-xs text-slate-400">{s.name}</p>
            <div className="mt-3 grid grid-cols-2 gap-y-1 text-sm">
              <span>السعر</span><b>{price(a.entry)}</b>
              {a.targets.map((t, i) => [<span key={`l${i}`}>هدف {i + 1}</span>, <b key={i} className="text-emerald-400">{price(t)}</b>])}
              <span>وقف الخسارة</span><b className="text-rose-400">{price(a.stop)}</b>
            </div>
          </Link>
        ))}
      </div>
      {!picks.length && <div className="card">لا توجد أسهم تحقق الشروط حاليًا.</div>}
      <div className="grid gap-4 md:grid-cols-3">
        <StockRows title="تشبع بيعي (RSI ≤ 30)" stocks={liquid.filter((s) => s.rsi! <= 30).slice(0, 8)} />
        <StockRows title="تشبع شرائي (RSI ≥ 70)" stocks={liquid.filter((s) => s.rsi! >= 70).slice(0, 8)} />
        <StockRows title="قرب قمة 52 أسبوع" stocks={liquid.filter((s) => s.high52 && s.close >= s.high52 * 0.97).slice(0, 8)} />
      </div>
    </div>
  );
}
