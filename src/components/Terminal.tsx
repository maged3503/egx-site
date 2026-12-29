"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import type { MarketIndex, Stock } from "@/lib/market";
import { analyze } from "@/lib/analysis";
import { compact, pct, price, tone } from "@/lib/format";
import TradingViewChart from "./TradingViewChart";
import { Badge, Unavailable } from "./ui";

type Tab = "all" | "egx30" | "up" | "down";

const tabs: [Tab, string][] = [
  ["all", "الكل"],
  ["egx30", "EGX30"],
  ["up", "الأكثر ارتفاعًا"],
  ["down", "الأكثر انخفاضًا"],
];

function cairoParts() {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "Africa/Cairo",
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  }).formatToParts(new Date());
  const g = (t: string) => parts.find((p) => p.type === t)?.value ?? "";
  return { day: g("weekday"), hm: `${g("hour")}:${g("minute")}`, hms: `${g("hour")}:${g("minute")}:${g("second")}` };
}

function marketOpen() {
  const { day, hm } = cairoParts();
  return ["Sun", "Mon", "Tue", "Wed", "Thu"].includes(day) && hm >= "10:00" && hm < "14:30";
}

export default function Terminal({
  initialStocks,
  initialIndices,
}: {
  initialStocks: Stock[];
  initialIndices: MarketIndex[];
}) {
  const [stocks, setStocks] = useState(initialStocks);
  const [indices, setIndices] = useState(initialIndices);
  const [updatedAt, setUpdatedAt] = useState(Date.now());
  const [symbol, setSymbol] = useState(
    initialStocks.some((s) => s.symbol === "COMI") ? "COMI" : (initialStocks[0]?.symbol ?? "")
  );
  const [q, setQ] = useState("");
  const [tab, setTab] = useState<Tab>("all");
  const [clock, setClock] = useState("");
  const [open, setOpen] = useState(false);
  const [spinning, setSpinning] = useState(false);

  const refresh = useCallback(async () => {
    try {
      setSpinning(true);
      const r = await fetch("/api/market", { cache: "no-store" });
      const j = (await r.json()) as { stocks: Stock[]; indices: MarketIndex[]; updatedAt: number };
      if (j.stocks?.length) {
        setStocks(j.stocks);
        setIndices(j.indices);
        setUpdatedAt(j.updatedAt);
      }
    } catch {
      /* keep old data */
    } finally {
      setSpinning(false);
    }
  }, []);

  useEffect(() => {
    const tick = () => {
      setClock(cairoParts().hms);
      setOpen(marketOpen());
    };
    tick();
    const t = setInterval(tick, 1000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    const t = setInterval(refresh, 60_000);
    return () => clearInterval(t);
  }, [refresh]);

  const list = useMemo(() => {
    const term = q.trim().toLowerCase();
    let rows = stocks.filter(
      (s) =>
        (!term || s.symbol.toLowerCase().includes(term) || s.name.toLowerCase().includes(term)) &&
        (tab !== "egx30" || s.egx30) &&
        (tab !== "up" || s.change > 0) &&
        (tab !== "down" || s.change < 0)
    );
    rows = [...rows].sort((a, b) =>
      tab === "up" ? b.change - a.change : tab === "down" ? a.change - b.change : b.value - a.value
    );
    return rows.slice(0, 100);
  }, [stocks, q, tab]);

  const sectors = useMemo(() => {
    const m = new Map<string, { sum: number; n: number }>();
    stocks.forEach((s) => {
      const e = m.get(s.sector) ?? { sum: 0, n: 0 };
      e.sum += s.change;
      e.n++;
      m.set(s.sector, e);
    });
    return [...m]
      .map(([name, e]) => ({ name, avg: e.sum / e.n }))
      .sort((a, b) => b.avg - a.avg)
      .slice(0, 12);
  }, [stocks]);

  const tape = useMemo(() => [...stocks].sort((a, b) => b.value - a.value).slice(0, 40), [stocks]);

  if (!stocks.length) return <Unavailable />;

  const s = stocks.find((x) => x.symbol === symbol) ?? stocks[0];
  const a = analyze(s);
  const upCount = stocks.filter((x) => x.change > 0).length;
  const downCount = stocks.filter((x) => x.change < 0).length;

  return (
    <div className="space-y-3">
      {/* top strip */}
      <div className="card flex flex-wrap items-center gap-x-5 gap-y-2 !py-3 text-sm">
        <span className={`rounded-full px-3 py-1 text-xs font-bold ${open ? "bg-emerald-500/15 text-emerald-300" : "bg-rose-500/15 text-rose-300"}`}>
          {open ? "🟢 السوق مفتوح" : "🔴 السوق مغلق"}
        </span>
        <span dir="ltr" className="font-mono text-slate-300">{clock} 🇪🇬</span>
        {indices.map((i) => (
          <span key={i.code} className="whitespace-nowrap">
            <b>{i.name}</b> {price(i.value)} <span dir="ltr" className={tone(i.change)}>{pct(i.change)}</span>
          </span>
        ))}
        <span className="whitespace-nowrap">
          <span className="text-emerald-400">▲ {upCount}</span> · <span className="text-rose-400">▼ {downCount}</span>
        </span>
        <button onClick={refresh} className="mr-auto rounded-lg bg-white/10 px-3 py-1 text-xs hover:bg-white/20">
          {spinning ? "…" : "↻ تحديث"} · {new Date(updatedAt).toLocaleTimeString("en-GB", { timeZone: "Africa/Cairo" })}
        </button>
      </div>

      {/* sectors strip */}
      <div className="flex gap-2 overflow-x-auto pb-1 text-xs">
        {sectors.map((g) => (
          <span key={g.name} className="whitespace-nowrap rounded-lg bg-white/5 px-3 py-1.5">
            {g.name} <b dir="ltr" className={tone(g.avg)}>{pct(g.avg)}</b>
          </span>
        ))}
      </div>

      <div className="grid gap-3 lg:grid-cols-12">
        {/* stock list */}
        <section className="card !p-3 lg:col-span-3">
          <input value={q} onChange={(e) => setQ(e.target.value)} className="input !py-1.5 text-sm" placeholder="بحث…" />
          <div className="my-2 flex gap-1 overflow-x-auto">
            {tabs.map(([k, label]) => (
              <button
                key={k}
                onClick={() => setTab(k)}
                className={`whitespace-nowrap rounded-lg px-2.5 py-1 text-xs ${tab === k ? "bg-emerald-500 text-slate-950" : "bg-white/10"}`}
              >
                {label}
              </button>
            ))}
          </div>
          <div className="max-h-[55vh] space-y-0.5 overflow-y-auto lg:h-[calc(100vh-380px)] lg:max-h-none lg:min-h-[480px]">
            {list.map((r) => (
              <button
                key={r.symbol}
                onClick={() => setSymbol(r.symbol)}
                className={`flex w-full items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-sm hover:bg-white/5 ${r.symbol === s.symbol ? "bg-emerald-500/15" : ""}`}
              >
                <span className="min-w-0 text-right">
                  <b className="block text-emerald-200">{r.symbol}</b>
                  <span className="block truncate text-[11px] text-slate-400">{r.name}</span>
                </span>
                <span dir="ltr" className="text-left">
                  <span className="block">{price(r.close)}</span>
                  <span className={`text-xs ${tone(r.change)}`}>{pct(r.change)}</span>
                </span>
              </button>
            ))}
            {!list.length && <p className="p-4 text-center text-sm text-slate-400">لا نتائج</p>}
          </div>
        </section>

        {/* chart */}
        <section className="card !p-3 lg:col-span-6">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2 px-1">
            <div>
              <b className="text-lg">{s.symbol}</b> <Badge v={a.verdict} />
              <span className="mr-2 text-sm text-slate-400">{s.name}</span>
            </div>
            <div dir="ltr" className="text-sm">
              <b className="text-lg">{price(s.close)}</b> <span className={tone(s.change)}>{pct(s.change)}</span>
            </div>
          </div>
          <div className="h-[60vh] overflow-hidden rounded-xl lg:h-[calc(100vh-380px)] lg:min-h-[480px]">
            <TradingViewChart symbol={s.symbol} />
          </div>
          <p className="mt-1 px-1 text-[11px] text-slate-500">رسم تفاعلي: غيّر الفريم وضيف مؤشرات من داخل الرسم.</p>
        </section>

        {/* details */}
        <section className="card space-y-3 !p-4 lg:col-span-3">
          <div className="grid grid-cols-2 gap-2 text-center text-sm">
            {[
              ["الافتتاح", price(s.open)],
              ["الأعلى", price(s.high)],
              ["الأدنى", price(s.low)],
              ["الحجم", compact(s.volume)],
              ["القيمة", compact(s.value)],
              ["RSI", s.rsi?.toFixed(0) ?? "—"],
            ].map(([l, v]) => (
              <div key={l} className="rounded-lg bg-white/5 p-2">
                <div className="text-[11px] text-slate-400">{l}</div>
                <b>{v}</b>
              </div>
            ))}
          </div>
          <div>
            <h3 className="mb-1 text-sm font-bold">الخلاصة الفنية — {a.score}%</h3>
            <div className="mb-2 h-1.5 rounded-full bg-slate-700">
              <div className="h-1.5 rounded-full bg-emerald-500" style={{ width: `${a.score}%` }} />
            </div>
            {a.points.slice(0, 4).map((p) => (
              <p key={p.label} className="border-t border-white/5 py-1 text-xs">
                <span className="text-slate-400">{p.label}: </span>
                <span className={tone(p.tone)}>{p.text}</span>
              </p>
            ))}
          </div>
          <div className="grid grid-cols-2 gap-2 text-center text-xs">
            <div className="rounded-lg bg-emerald-500/10 p-2">
              <div className="text-slate-400">هدف 1 / وقف</div>
              <b className="text-emerald-400">{price(a.targets[0])}</b> / <b className="text-rose-400">{price(a.stop)}</b>
            </div>
            <div className="rounded-lg bg-white/5 p-2">
              <div className="text-slate-400">دعم / مقاومة</div>
              <b>{price(a.supports[0] ?? null)}</b> / <b>{price(a.resistances[0] ?? null)}</b>
            </div>
          </div>
          <div className="flex gap-2 text-sm">
            <Link href={`/stocks/${s.symbol}`} className="flex-1 rounded-xl bg-white/10 px-3 py-2 text-center font-bold">التحليل الكامل</Link>
            <Link href={`/alerts?symbol=${s.symbol}`} className="rounded-xl bg-white/10 px-3 py-2">🔔</Link>
            <Link href={`/portfolio?symbol=${s.symbol}`} className="rounded-xl bg-white/10 px-3 py-2">+ 💼</Link>
          </div>
        </section>
      </div>

      {/* ticker tape */}
      <div className="card overflow-hidden !p-2">
        <div dir="ltr" className="animate-ticker flex w-max gap-8 whitespace-nowrap text-sm">
          {[...tape, ...tape].map((t, i) => (
            <span key={i}>
              <b>{t.symbol}</b> {price(t.close)} <span className={tone(t.change)}>{pct(t.change)}</span>
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
