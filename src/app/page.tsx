import Link from "next/link";
import { getIndices, getStocks } from "@/lib/market";
import { compact, pct, price, tone } from "@/lib/format";
import { StockRows, Unavailable } from "@/components/ui";

export const dynamic = "force-dynamic";

export default async function Home() {
  const [stocks, indices] = await Promise.all([getStocks(), getIndices()]);
  const liquid = stocks.filter((s) => s.value > 500_000);
  const sorted = [...liquid].sort((a, b) => b.change - a.change);
  const up = stocks.filter((s) => s.change > 0).length;
  const down = stocks.filter((s) => s.change < 0).length;
  const flat = stocks.length - up - down;
  const features = [
    ["🖥️", "منصة التداول", "شاشة لحظية: رسم بياني ومؤشرات وقائمة أسهم", "/terminal"],
    ["🧠", "تحليل فني آلي", "اتجاه وزخم ودعم ومقاومة لكل سهم", "/stocks"],
    ["🎯", "إشارات وأهداف", "أسهم مرشحة مع ثلاثة أهداف ووقف خسارة", "/signals"],
    ["💼", "محفظة ذكية", "تابع ربحك وخسارتك ورأي تحليلي لكل سهم", "/portfolio"],
    ["🔔", "تنبيهات الأسعار", "حدّد السعر اللي يهمك وتابعه", "/alerts"],
  ];
  return (
    <div className="space-y-8">
      <section className="rounded-3xl border border-emerald-500/20 bg-gradient-to-bl from-emerald-900/50 via-slate-900 to-slate-950 px-6 py-12 text-center">
        <h1 className="text-3xl font-black leading-relaxed sm:text-5xl">حلّل البورصة المصرية <span className="text-emerald-400">بذكاء</span></h1>
        <p className="mx-auto mt-3 max-w-xl text-slate-300">أسعار وتحليل فني آلي لأكثر من {stocks.length || 200} سهم، مجانًا وبدون تسجيل.</p>
        <form action="/stocks" className="mx-auto mt-6 flex max-w-md gap-2">
          <input name="q" className="input" placeholder="ابحث برمز السهم أو اسمه… مثال COMI" />
          <button className="btn">بحث</button>
        </form>
      </section>

      {!stocks.length && <Unavailable />}

      <section className="grid gap-4 sm:grid-cols-3">
        {indices.map((i) => (
          <div key={i.code} className="card">
            <div className="text-sm text-slate-400">مؤشر {i.name}</div>
            <div className="mt-1 text-2xl font-black">{price(i.value)}</div>
            <div dir="ltr" className={`text-right ${tone(i.change)}`}>{pct(i.change)}</div>
          </div>
        ))}
      </section>

      {stocks.length > 0 && (
        <section className="card">
          <div className="flex flex-wrap justify-between gap-2 text-sm">
            <span className="text-emerald-400">صاعد {up}</span><span className="text-slate-400">ثابت {flat}</span><span className="text-rose-400">هابط {down}</span>
            <span>قيمة التداول: {compact(stocks.reduce((a, s) => a + s.value, 0))} ج.م</span>
          </div>
          <div className="mt-3 flex h-3 overflow-hidden rounded-full bg-slate-700">
            <div className="bg-emerald-500" style={{ width: `${(up / stocks.length) * 100}%` }} />
            <div className="bg-slate-600" style={{ width: `${(flat / stocks.length) * 100}%` }} />
            <div className="bg-rose-500" style={{ width: `${(down / stocks.length) * 100}%` }} />
          </div>
        </section>
      )}

      <div className="grid gap-4 md:grid-cols-3">
        <StockRows title="🚀 الأكثر ارتفاعًا" stocks={sorted.filter((s) => s.change > 0).slice(0, 6)} />
        <StockRows title="📉 الأكثر انخفاضًا" stocks={sorted.filter((s) => s.change < 0).reverse().slice(0, 6)} />
        <StockRows title="🔥 الأعلى سيولة" stocks={[...stocks].sort((a, b) => b.value - a.value).slice(0, 6)} />
      </div>

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {features.map(([icon, t, d, href]) => (
          <Link key={href} href={href} className="card hover:border-emerald-400/50">
            <div className="text-3xl">{icon}</div><h3 className="mt-2 font-bold">{t}</h3><p className="text-sm text-slate-400">{d}</p>
          </Link>
        ))}
      </section>
    </div>
  );
}
