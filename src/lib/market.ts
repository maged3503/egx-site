import "server-only";

export type Stock = {
  symbol: string; name: string; sector: string;
  close: number; change: number; volume: number; value: number;
  open: number | null; high: number | null; low: number | null;
  rsi: number | null; sma20: number | null; sma50: number | null; sma200: number | null;
  macd: number | null; macdSignal: number | null; atr: number | null;
  s1: number | null; s2: number | null; r1: number | null; r2: number | null;
  marketCap: number | null; pe: number | null; pb: number | null;
  high52: number | null; low52: number | null; rating: number | null; egx30: boolean;
};

export type MarketIndex = { code: string; name: string; value: number; change: number };
export type Candle = { time: number; open: number; high: number; low: number; close: number; volume: number };

const SECTORS: Record<string, string> = {
  Finance: "الخدمات المالية والعقارات", "Process Industries": "الكيماويات والصناعات التحويلية",
  "Non-Energy Minerals": "الموارد الأساسية ومواد البناء", "Health Technology": "الأدوية",
  "Consumer Non-Durables": "الأغذية والمشروبات", "Retail Trade": "تجارة التجزئة", Transportation: "النقل",
  "Health Services": "الرعاية الصحية", "Producer Manufacturing": "الصناعات الهندسية",
  "Energy Minerals": "الطاقة", "Technology Services": "تكنولوجيا المعلومات",
  "Industrial Services": "المقاولات والخدمات الصناعية", "Distribution Services": "التوزيع",
  "Consumer Services": "السياحة والخدمات", "Electronic Technology": "الإلكترونيات", Utilities: "المرافق",
  Communications: "الاتصالات", "Commercial Services": "الخدمات التجارية",
  "Consumer Durables": "السلع المعمرة", Miscellaneous: "متنوع",
};

const COLUMNS = ["name","description","sector","close","change","volume","Value.Traded","open","high","low",
  "RSI","SMA20","SMA50","SMA200","MACD.macd","MACD.signal","ATR",
  "Pivot.M.Classic.S1","Pivot.M.Classic.S2","Pivot.M.Classic.R1","Pivot.M.Classic.R2",
  "market_cap_basic","price_earnings_ttm","price_book_fq","price_52_week_high","price_52_week_low","Recommend.All","indexes"];

type Cache<T> = { at: number; data: T };
let stockCache: Cache<Stock[]> | null = null;
let indexCache: Cache<MarketIndex[]> | null = null;
const TTL = 60_000;

async function scan(url: string, body: unknown) {
  const init = {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "user-agent":
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36",
      origin: "https://www.tradingview.com",
      referer: "https://www.tradingview.com/",
    },
    body: JSON.stringify(body),
    cache: "no-store" as const,
  };
  let last = 0;
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const res = await fetch(url, { ...init, signal: AbortSignal.timeout(12_000) });
      if (res.ok) return (await res.json()) as { data: { s: string; d: unknown[] }[] };
      last = res.status;
    } catch {
      last = -1;
    }
    if (attempt < 2) await new Promise((r) => setTimeout(r, 1500 * (attempt + 1)));
  }
  throw new Error(`market ${last}`);
}

export async function getStocks(): Promise<Stock[]> {
  if (stockCache && Date.now() - stockCache.at < TTL) return stockCache.data;
  try {
    const json = await scan("https://scanner.tradingview.com/egypt/scan", {
      options: { lang: "ar" }, columns: COLUMNS, range: [0, 500],
      sort: { sortBy: "Value.Traded", sortOrder: "desc" },
    });
    const data = json.data.map(({ d }) => {
      const v = Object.fromEntries(COLUMNS.map((c, i) => [c, d[i]])) as Record<string, unknown>;
      const n = (k: string) => (typeof v[k] === "number" ? (v[k] as number) : null);
      return {
        symbol: String(v.name), name: String(v.description), sector: SECTORS[String(v.sector)] ?? "غير مصنف",
        close: n("close") ?? 0, change: n("change") ?? 0, volume: n("volume") ?? 0, value: n("Value.Traded") ?? 0,
        open: n("open"), high: n("high"), low: n("low"), rsi: n("RSI"),
        sma20: n("SMA20"), sma50: n("SMA50"), sma200: n("SMA200"),
        macd: n("MACD.macd"), macdSignal: n("MACD.signal"), atr: n("ATR"),
        s1: n("Pivot.M.Classic.S1"), s2: n("Pivot.M.Classic.S2"), r1: n("Pivot.M.Classic.R1"), r2: n("Pivot.M.Classic.R2"),
        marketCap: n("market_cap_basic"), pe: n("price_earnings_ttm"), pb: n("price_book_fq"),
        high52: n("price_52_week_high"), low52: n("price_52_week_low"), rating: n("Recommend.All"),
        egx30: Array.isArray(v.indexes) && (v.indexes as { proname: string }[]).some((x) => x.proname === "EGX:EGX30"),
      } satisfies Stock;
    }).filter((s) => s.close > 0);
    stockCache = { at: Date.now(), data };
    return data;
  } catch (e) {
    console.error("getStocks failed", e);
    return stockCache?.data ?? [];
  }
}

export async function getStock(symbol: string) {
  return (await getStocks()).find((s) => s.symbol === symbol.toUpperCase());
}

export async function getIndices(): Promise<MarketIndex[]> {
  if (indexCache && Date.now() - indexCache.at < TTL) return indexCache.data;
  const names: Record<string, string> = { "EGX:EGX30": "EGX30", "EGX:EGX70EWI": "EGX70", "EGX:EGX100EWI": "EGX100" };
  try {
    const json = await scan("https://scanner.tradingview.com/global/scan", {
      symbols: { tickers: Object.keys(names) }, columns: ["close", "change"],
    });
    const data = json.data.map((r) => ({ code: r.s, name: names[r.s], value: Number(r.d[0]), change: Number(r.d[1]) }));
    indexCache = { at: Date.now(), data };
    return data;
  } catch (e) {
    console.error("getIndices failed", e);
    return indexCache?.data ?? [];
  }
}

export async function getHistory(symbol: string): Promise<Candle[]> {
  try {
    const res = await fetch(
      `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(symbol)}.CA?range=2y&interval=1d`,
      { headers: { "user-agent": "Mozilla/5.0" }, next: { revalidate: 900 }, signal: AbortSignal.timeout(12_000) },
    );
    if (!res.ok) return [];
    const r = (await res.json()).chart?.result?.[0];
    if (!r?.timestamp) return [];
    const q = r.indicators.quote[0];
    return (r.timestamp as number[])
      .map((time, i) => ({ time, open: q.open[i], high: q.high[i], low: q.low[i], close: q.close[i], volume: q.volume[i] ?? 0 }))
      .filter((c) => c.open > 0 && c.high > 0 && c.low > 0 && c.close > 0);
  } catch {
    return [];
  }
}
