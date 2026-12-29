import Terminal from "@/components/Terminal";
import { getIndices, getStocks } from "@/lib/market";

export const dynamic = "force-dynamic";
export const metadata = { title: "منصة التداول" };

export default async function Page() {
  const [stocks, indices] = await Promise.all([getStocks(), getIndices()]);
  return (
    <div className="mx-[calc(50%-50vw)] px-3">
      <Terminal initialStocks={stocks} initialIndices={indices} />
    </div>
  );
}
