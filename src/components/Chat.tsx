"use client";
import { useState } from "react";
import { ask } from "@/app/assistant/actions";

export default function Chat() {
  const [msgs, setMsgs] = useState<{ me: boolean; text: string }[]>([{ me: false, text: "أهلًا 👋 اسألني عن أي سهم في البورصة المصرية، مثلًا: حلل COMI" }]);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  async function send(t: string) {
    if (!t.trim() || busy) return;
    setBusy(true); setText("");
    setMsgs((m) => [...m, { me: true, text: t }]);
    let reply = "حصل خطأ، حاول تاني.";
    try { reply = await ask(t); } catch {}
    setMsgs((m) => [...m, { me: false, text: reply }]);
    setBusy(false);
  }
  return (
    <div className="card space-y-4">
      <div className="h-[55vh] space-y-3 overflow-y-auto" aria-live="polite">
        {msgs.map((m, i) => <div key={i} className={`max-w-[85%] whitespace-pre-line rounded-2xl px-4 py-3 text-sm ${m.me ? "mr-auto bg-emerald-600" : "bg-slate-800"}`}>{m.text}</div>)}
        {busy && <div className="text-sm text-slate-400">بيحلل…</div>}
      </div>
      <div className="flex flex-wrap gap-2">{["حلل COMI", "فرص اليوم", "الأكثر ارتفاعًا", "الأعلى سيولة"].map((s) => <button key={s} onClick={() => send(s)} className="rounded-full bg-white/10 px-3 py-1 text-sm">{s}</button>)}</div>
      <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); send(text); }}>
        <input className="input" value={text} onChange={(e) => setText(e.target.value)} placeholder="اكتب سؤالك…" />
        <button className="btn" disabled={busy}>إرسال</button>
      </form>
    </div>
  );
}
