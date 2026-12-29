"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import { compact, pct, price, tone } from "@/lib/format";

export type Row = { symbol: string; name: string; sector: string; close: number; change: number; value: number; rsi: number | null; egx30: boolean };
type Key = "symbol" | "close" | "change" | "value" | "rsi";

export default function StockTable({ rows, initial }: { rows: Row[]; initial: string }) {
  const [q, setQ] = useState(initial);
  const [sector, setSector] = useState("");
  const [only30, setOnly30] = useState(false);
  const [sort, setSort] = useState<{ key: Key; dir: 1 | -1 }>({ key: "value", dir: -1 });
  const sectors = useMemo(() => [...new Set(rows.map((r) => r.sector))].sort(), [rows]);
  const term = q.trim().toLowerCase();
  const list = rows
    .filter((r) => (!sector || r.sector === sector) && (!only30 || r.egx30) && (!term || r.symbol.toLowerCase().includes(term) || r.name.toLowerCase().includes(term)))
    .sort((a, b) => sort.key === "symbol" ? a.symbol.localeCompare(b.symbol) * sort.dir : ((a[sort.key] ?? 0) - (b[sort.key] ?? 0)) * sort.dir);
  const th = (key: Key, label: string) => (
    <th className="px-3 py-3 text-right">
      <button onClick={() => setSort({ key, dir: sort.key === key ? (sort.dir === 1 ? -1 : 1) : -1 })}>{label} {sort.key === key ? (sort.dir === 1 ? "▲" : "▼") : ""}</button>
    </th>
  );
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <input className="input max-w-xs" value={q} onChange={(e) => setQ(e.target.value)} placeholder="ابحث بالرمز أو الاسم" />
        <select className="input max-w-xs" value={sector} onChange={(e) => setSector(e.target.value)}>
          <option value="">كل القطاعات</option>{sectors.map((s) => <option key={s}>{s}</option>)}
        </select>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={only30} onChange={(e) => setOnly30(e.target.checked)} /> EGX30 فقط</label>
        <span className="text-sm text-slate-400">{list.length} سهم</span>
      </div>
      <div className="card overflow-x-auto !p-0">
        <table className="w-full min-w-[560px] text-sm">
          <thead className="bg-white/5 text-slate-300"><tr>{th("symbol", "السهم")}{th("close", "السعر")}{th("change", "التغير")}{th("value", "قيمة التداول")}{th("rsi", "RSI")}</tr></thead>
          <tbody>
            {list.map((r) => (
              <tr key={r.symbol} className="border-t border-white/5 hover:bg-white/5">
                <td className="px-3 py-2.5"><Link href={`/stocks/${r.symbol}`}><b className="text-emerald-300">{r.symbol}</b><div className="text-xs text-slate-400">{r.name}</div></Link></td>
                <td className="px-3">{price(r.close)}</td>
                <td className={`px-3 ${tone(r.change)}`}><span dir="ltr">{pct(r.change)}</span></td>
                <td className="px-3">{compact(r.value)}</td>
                <td className="px-3">{r.rsi?.toFixed(0) ?? "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {!list.length && <p className="p-6 text-center text-slate-400">لا توجد نتائج</p>}
      </div>
    </div>
  );
}
