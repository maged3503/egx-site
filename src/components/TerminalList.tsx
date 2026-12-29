"use client";
import Link from "next/link";
import { useState } from "react";
import { pct, price, tone } from "@/lib/format";

export type TRow = { symbol: string; name: string; close: number; change: number };

export default function TerminalList({ rows, active }: { rows: TRow[]; active: string }) {
  const [q, setQ] = useState("");
  const t = q.trim().toLowerCase();
  const list = rows.filter((r) => !t || r.symbol.toLowerCase().includes(t) || r.name.toLowerCase().includes(t));
  return (
    <div className="card flex !p-3">
      <div className="w-full">
        <input className="input mb-2" value={q} onChange={(e) => setQ(e.target.value)} placeholder="بحث عن سهم…" />
        <div className="max-h-[70vh] space-y-1 overflow-y-auto">
          {list.map((r) => (
            <Link key={r.symbol} href={`/terminal?symbol=${r.symbol}`} className={`flex items-center justify-between rounded-lg px-2 py-1.5 text-sm hover:bg-white/5 ${r.symbol === active ? "bg-emerald-500/15" : ""}`}>
              <div className="min-w-0"><b>{r.symbol}</b><div className="truncate text-xs text-slate-400">{r.name}</div></div>
              <div className="shrink-0 text-left" dir="ltr"><div>{price(r.close)}</div><div className={`text-xs ${tone(r.change)}`}>{pct(r.change)}</div></div>
            </Link>
          ))}
          {!list.length && <p className="p-4 text-center text-sm text-slate-400">لا توجد نتائج</p>}
        </div>
      </div>
    </div>
  );
}
