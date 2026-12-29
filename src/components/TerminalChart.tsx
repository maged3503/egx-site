"use client";
import { useMemo, useState } from "react";
import type { Candle } from "@/lib/market";
import { bollinger, ema, macd, rsi } from "@/lib/indicators";
import { compact, price } from "@/lib/format";

const RANGES = [["شهر", 22], ["3 شهور", 66], ["6 شهور", 132], ["سنة", 250], ["الكل", 9999]] as const;

export default function TerminalChart({ candles }: { candles: Candle[] }) {
  const [range, setRange] = useState(132);
  const [hover, setHover] = useState<number | null>(null);
  const ind = useMemo(() => {
    const closes = candles.map((c) => c.close);
    return { e20: ema(closes, 20), e50: ema(closes, 50), r: rsi(closes), m: macd(closes), b: bollinger(closes) };
  }, [candles]);
  const start = Math.max(0, candles.length - range);
  const data = candles.slice(start);
  const sl = (a: (number | null)[]) => a.slice(start);
  const e20 = sl(ind.e20), e50 = sl(ind.e50), rs = sl(ind.r);
  const mL = sl(ind.m.line), mS = sl(ind.m.signalLine), mH = sl(ind.m.hist);
  const bU = sl(ind.b.upper), bL = sl(ind.b.lower);

  const W = 800, H = 300, VH = 46, RH = 84, MH = 84;
  const band = [...data.flatMap((c) => [c.high, c.low]),
    ...bU.filter((v): v is number => v !== null),
    ...bL.filter((v): v is number => v !== null)];
  const hi = Math.max(...band), lo = Math.min(...band);
  const maxV = Math.max(...data.map((c) => c.volume), 1);
  const step = W / data.length;
  const x = (i: number) => (i + 0.5) * step;
  const y = (p: number) => 8 + ((hi - p) / (hi - lo || 1)) * (H - 16);
  const yR = (v: number) => H + VH + 6 + ((100 - v) / 100) * (RH - 12);
  const mMax = Math.max(1e-9, ...mH.filter((v): v is number => v !== null).map(Math.abs), ...mL.filter((v): v is number => v !== null).map(Math.abs));
  const yM = (v: number) => H + VH + RH + 8 + (1 - (v + mMax) / (2 * mMax)) * (MH - 16);
  const pts = (vals: (number | null)[], f: (v: number) => number) =>
    vals.map((v, i) => (v === null ? "" : `${x(i).toFixed(1)},${f(v).toFixed(1)}`)).filter(Boolean).join(" ");
  const h = hover ?? data.length - 1;
  const c = data[h];
  const total = H + VH + RH + MH;

  return (
    <div className="card">
      <div className="mb-2 flex flex-wrap gap-1">
        {RANGES.map(([l, n]) => (
          <button key={l} onClick={() => { setRange(n); setHover(null); }} className={`rounded-lg px-3 py-1 text-sm ${range === n ? "bg-emerald-500 text-slate-950" : "bg-white/5"}`}>{l}</button>
        ))}
      </div>
      <p className="mb-2 text-xs text-slate-400">
        {new Date(c.time * 1000).toISOString().slice(0, 10)} · فتح {price(c.open)} · أعلى {price(c.high)} · أدنى {price(c.low)} · إغلاق {price(c.close)} · حجم {compact(c.volume)} · RSI {rs[h]?.toFixed(0) ?? "—"}
      </p>
      <svg viewBox={`0 0 ${W} ${total}`} className="w-full touch-none"
        onPointerLeave={() => setHover(null)}
        onPointerMove={(e) => { const r = e.currentTarget.getBoundingClientRect(); setHover(Math.min(data.length - 1, Math.max(0, Math.floor(((e.clientX - r.left) / r.width) * data.length)))); }}>
        {data.map((d, i) => {
          const col = d.close >= d.open ? "#34d399" : "#fb7185";
          const vh = (d.volume / maxV) * (VH - 6);
          return (
            <g key={d.time}>
              <line x1={x(i)} x2={x(i)} y1={y(d.high)} y2={y(d.low)} stroke={col} />
              <rect x={x(i) - step * 0.35} width={Math.max(1, step * 0.7)} y={y(Math.max(d.open, d.close))} height={Math.max(1, Math.abs(y(d.open) - y(d.close)))} fill={col} />
              <rect x={x(i) - step * 0.35} width={Math.max(1, step * 0.7)} y={H + VH - vh} height={vh} fill={col} opacity={0.35} />
            </g>
          );
        })}
        <polyline points={pts(bU, y)} fill="none" stroke="#64748b" strokeWidth={1} strokeDasharray="3" />
        <polyline points={pts(bL, y)} fill="none" stroke="#64748b" strokeWidth={1} strokeDasharray="3" />
        <polyline points={pts(e20, y)} fill="none" stroke="#fbbf24" strokeWidth={1.5} />
        <polyline points={pts(e50, y)} fill="none" stroke="#38bdf8" strokeWidth={1.5} />
        <line x1={0} x2={W} y1={H + VH} y2={H + VH} stroke="#ffffff" opacity={0.15} />
        {[70, 30].map((l) => (<line key={l} x1={0} x2={W} y1={yR(l)} y2={yR(l)} stroke="#fb7185" opacity={0.4} strokeDasharray="4" />))}
        <polyline points={pts(rs, yR)} fill="none" stroke="#c084fc" strokeWidth={1.5} />
        <text x={4} y={H + VH + 14} fill="#c084fc" fontSize={11}>RSI</text>
        <line x1={0} x2={W} y1={H + VH + RH} y2={H + VH + RH} stroke="#ffffff" opacity={0.15} />
        <line x1={0} x2={W} y1={yM(0)} y2={yM(0)} stroke="#94a3b8" opacity={0.4} strokeDasharray="4" />
        {mH.map((v, i) => v === null ? null : (
          <rect key={i} x={x(i) - step * 0.35} width={Math.max(1, step * 0.7)} y={v >= 0 ? yM(v) : yM(0)} height={Math.max(1, Math.abs(yM(v) - yM(0)))} fill={v >= 0 ? "#34d399" : "#fb7185"} opacity={0.7} />
        ))}
        <polyline points={pts(mL, yM)} fill="none" stroke="#38bdf8" strokeWidth={1.5} />
        <polyline points={pts(mS, yM)} fill="none" stroke="#fbbf24" strokeWidth={1.5} />
        <text x={4} y={H + VH + RH + 14} fill="#38bdf8" fontSize={11}>MACD</text>
        {hover !== null && <line x1={x(hover)} x2={x(hover)} y1={0} y2={total} stroke="#94a3b8" strokeDasharray="4" />}
      </svg>
      <div className="mt-1 flex flex-wrap gap-3 text-xs text-slate-400">
        <span className="text-amber-400">— متوسط 20</span><span className="text-sky-400">— متوسط 50</span>
        <span className="text-slate-500">- - بولينجر</span><span className="text-purple-400">— RSI</span><span className="text-sky-400">— MACD</span>
      </div>
    </div>
  );
}
