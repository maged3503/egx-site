"use client";
import { useState } from "react";
import type { Candle } from "@/lib/market";
import { compact, price } from "@/lib/format";

const RANGES = [["شهر", 22], ["3 شهور", 66], ["6 شهور", 132], ["سنة", 250]] as const;

function sma(data: Candle[], n: number) {
  let sum = 0;
  return data.map((c, i) => { sum += c.close; if (i >= n) sum -= data[i - n].close; return i >= n - 1 ? sum / n : null; });
}

export default function Chart({ candles }: { candles: Candle[] }) {
  const [range, setRange] = useState(66);
  const [hover, setHover] = useState<number | null>(null);
  const start = Math.max(0, candles.length - range);
  const data = candles.slice(start);
  const s20 = sma(candles, 20).slice(start);
  const s50 = sma(candles, 50).slice(start);
  const W = 800, H = 320, V = 70;
  const lo = Math.min(...data.map((c) => c.low)), hi = Math.max(...data.map((c) => c.high));
  const maxV = Math.max(...data.map((c) => c.volume), 1);
  const step = W / data.length;
  const x = (i: number) => (i + 0.5) * step;
  const y = (p: number) => 8 + ((hi - p) / (hi - lo || 1)) * (H - 16);
  const line = (vals: (number | null)[]) => vals.map((v, i) => (v == null || v < lo || v > hi ? "" : `${x(i)},${y(v)}`)).filter(Boolean).join(" ");
  const c = data[hover ?? data.length - 1];
  return (
    <div className="card">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex gap-1">{RANGES.map(([l, n]) => <button key={n} onClick={() => { setRange(n); setHover(null); }} className={`rounded-lg px-3 py-1 text-sm ${range === n ? "bg-emerald-500 text-slate-950" : "bg-white/5"}`}>{l}</button>)}</div>
        <div className="text-xs text-slate-400"><span className="text-amber-400">— متوسط 20</span> · <span className="text-sky-400">— متوسط 50</span></div>
      </div>
      <p className="mb-2 text-xs text-slate-400">{new Date(c.time * 1000).toISOString().slice(0, 10)} · فتح {price(c.open)} · أعلى {price(c.high)} · أدنى {price(c.low)} · إغلاق {price(c.close)} · حجم {compact(c.volume)}</p>
      <svg direction="ltr" viewBox={`0 0 ${W} ${H + V}`} className="w-full touch-none" onPointerLeave={() => setHover(null)}
        onPointerMove={(e) => { const r = e.currentTarget.getBoundingClientRect(); setHover(Math.min(data.length - 1, Math.max(0, Math.floor(((e.clientX - r.left) / r.width) * data.length)))); }}>
        {data.map((d, i) => {
          const color = d.close >= d.open ? "#34d399" : "#fb7185";
          const vh = (d.volume / maxV) * (V - 8);
          return (
            <g key={d.time}>
              <line x1={x(i)} x2={x(i)} y1={y(d.high)} y2={y(d.low)} stroke={color} />
              <rect x={x(i) - step * 0.35} width={step * 0.7} y={y(Math.max(d.open, d.close))} height={Math.max(1, Math.abs(y(d.open) - y(d.close)))} fill={color} />
              <rect x={x(i) - step * 0.35} width={step * 0.7} y={H + V - vh} height={vh} fill={color} opacity={0.4} />
            </g>
          );
        })}
        <polyline points={line(s20)} fill="none" stroke="#fbbf24" strokeWidth={1.5} />
        <polyline points={line(s50)} fill="none" stroke="#38bdf8" strokeWidth={1.5} />
        {hover !== null && <line x1={x(hover)} x2={x(hover)} y1={0} y2={H + V} stroke="#94a3b8" strokeDasharray="4" />}
      </svg>
    </div>
  );
}
