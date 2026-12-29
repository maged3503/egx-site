"use server";
import { getStocks } from "@/lib/market";
import { analyze, isOpportunity } from "@/lib/analysis";
import { pct, price } from "@/lib/format";

export async function ask(question: string): Promise<string> {
  const q = String(question).slice(0, 300);
  const stocks = await getStocks();
  if (!stocks.length) return "بيانات السوق غير متاحة حاليًا، جرّب بعد شوية.";
  const words: string[] = q.toUpperCase().match(/[A-Z]{3,6}/g) ?? [];
  const normalize = (t: string) => t.replace(/[أإآ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي");
  const nq = normalize(q);
  const found = stocks.filter((s) => words.includes(s.symbol) || (s.name.length > 4 && nq.includes(normalize(s.name)))).slice(0, 3);
  if (found.length) {
    return found.map((s) => {
      const a = analyze(s);
      return `📊 ${s.symbol} — ${s.name}\nالسعر: ${price(s.close)} ج.م (${pct(s.change)})\nالاتجاه: ${a.verdict} (قوة ${a.score}%)\n${a.points.map((p) => `• ${p.label}: ${p.text}`).join("\n")}\nدعم: ${a.supports.map(price).join(" / ") || "—"}\nمقاومة: ${a.resistances.map(price).join(" / ") || "—"}\nأهداف استرشادية: ${a.targets.map(price).join(" / ")}\nوقف الخسارة: ${price(a.stop)}`;
    }).join("\n\n") + "\n\n⚠️ تحليل آلي وليس توصية.";
  }
  const list = (arr: typeof stocks) => arr.slice(0, 7).map((s) => `• ${s.symbol} (${s.name}): ${price(s.close)} | ${pct(s.change)}`).join("\n") || "لا يوجد حاليًا.";
  const liquid = stocks.filter((s) => s.value > 500_000);
  if (/ارتفاع|صاعد|طالع/.test(q)) return "الأكثر ارتفاعًا:\n" + list([...liquid].sort((a, b) => b.change - a.change));
  if (/انخفاض|هابط|نازل/.test(q)) return "الأكثر انخفاضًا:\n" + list([...liquid].sort((a, b) => a.change - b.change));
  if (/سيول|تداول/.test(q)) return "الأعلى سيولة:\n" + list([...stocks].sort((a, b) => b.value - a.value));
  if (/فرص|مرشح|اشتري|إشار|اشار/.test(q)) return "أسهم تحقق شروط الفلتر الفني (ليست توصية):\n" + list(stocks.filter(isOpportunity));
  return "اكتب رمز السهم (مثلًا COMI أو TMGH) أو اسأل: «الأكثر ارتفاعًا»، «الأعلى سيولة»، «فرص اليوم».";
}
