import type { Stock } from "./market";

export type Verdict = "صاعد" | "محايد" | "هابط";

export function analyze(s: Stock) {
  const points: { label: string; text: string; tone: number }[] = [];
  const add = (label: string, text: string, tone: number) => points.push({ label, text, tone });

  if (s.sma50) add("الاتجاه المتوسط", s.close > s.sma50 ? "السعر أعلى من متوسط 50 يوم" : "السعر أسفل متوسط 50 يوم", s.close > s.sma50 ? 1 : -1);
  if (s.sma200) add("الاتجاه الطويل", s.close > s.sma200 ? "السعر أعلى من متوسط 200 يوم" : "السعر أسفل متوسط 200 يوم", s.close > s.sma200 ? 1 : -1);
  if (s.sma20) add("المدى القصير", s.close > s.sma20 ? "السعر أعلى من متوسط 20 يوم" : "السعر أسفل متوسط 20 يوم", s.close > s.sma20 ? 1 : -1);
  if (s.macd !== null && s.macdSignal !== null)
    add("MACD", s.macd > s.macdSignal ? "تقاطع إيجابي فوق خط الإشارة" : "أسفل خط الإشارة", s.macd > s.macdSignal ? 1 : -1);
  if (s.rsi !== null) {
    const r = s.rsi.toFixed(0);
    if (s.rsi >= 70) add("RSI", `${r} — تشبع شرائي، احتمال تهدئة`, -1);
    else if (s.rsi <= 30) add("RSI", `${r} — تشبع بيعي، راقب إشارة ارتداد`, 0);
    else add("RSI", `${r} — ${s.rsi >= 50 ? "زخم إيجابي" : "زخم ضعيف"}`, s.rsi >= 50 ? 1 : -1);
  }

  const total = points.length || 1;
  const sum = points.reduce((a, p) => a + p.tone, 0);
  const score = Math.round(((sum + total) / (2 * total)) * 100);
  const verdict: Verdict = points.length < 3 ? "محايد" : score >= 70 ? "صاعد" : score <= 35 ? "هابط" : "محايد";

  const atr = s.atr ?? s.close * 0.03;
  const stop = Math.max(s.close - 1.5 * atr, s.close * 0.85);
  const risk = s.close - stop;
  const targets = [1, 2, 3].map((m) => s.close + m * risk);
  const supports = [s.s1, s.s2].filter((x): x is number => x !== null && x > 0 && x < s.close);
  const resistances = [s.r1, s.r2].filter((x): x is number => x !== null && x > s.close);

  return { points, score, verdict, entry: s.close, stop, targets, supports, resistances };
}

/** فرص مرشحة: اتجاه صاعد وزخم غير متشبع وسيولة معقولة */
export function isOpportunity(s: Stock) {
  return s.value > 2_000_000 && !!s.sma50 && s.close > s.sma50 && !!s.rsi && s.rsi >= 45 && s.rsi < 70 &&
    s.macd !== null && s.macdSignal !== null && s.macd > s.macdSignal;
}
