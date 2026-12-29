import StockTable from "@/components/StockTable";
import { Unavailable } from "@/components/ui";
import { getStocks } from "@/lib/market";

export const dynamic = "force-dynamic";
export const metadata = { title: "كل الأسهم" };

export default async function Page({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q = "" } = await searchParams;
  const rows = (await getStocks()).map(({ symbol, name, sector, close, change, value, rsi, egx30 }) => ({ symbol, name, sector, close, change, value, rsi, egx30 }));
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-black">أسهم البورصة المصرية</h1>
      {rows.length ? <StockTable key={q} rows={rows} initial={q} /> : <Unavailable />}
    </div>
  );
}
