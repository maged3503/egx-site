import { NextResponse } from "next/server";
import { getIndices, getStocks } from "@/lib/market";

export const dynamic = "force-dynamic";

export async function GET() {
  const [stocks, indices] = await Promise.all([getStocks(), getIndices()]);
  return NextResponse.json({ stocks, indices, updatedAt: Date.now() });
}
