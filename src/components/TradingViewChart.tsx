"use client";
import { useEffect, useRef } from "react";

export default function TradingViewChart({ symbol }: { symbol: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.innerHTML = "";
    const widget = document.createElement("div");
    widget.className = "tradingview-widget-container__widget";
    widget.style.height = "100%";
    widget.style.width = "100%";
    const s = document.createElement("script");
    s.src = "https://s3.tradingview.com/external-embedding/embed-widget-advanced-chart.js";
    s.async = true;
    s.innerHTML = JSON.stringify({
      symbol: `EGX:${symbol}`,
      interval: "D",
      theme: "dark",
      style: "1",
      locale: "ar",
      backgroundColor: "rgba(15, 23, 42, 1)",
      hide_side_toolbar: false,
      allow_symbol_change: false,
      studies: ["STD;RSI", "STD;MACD"],
      autosize: true,
    });
    el.appendChild(widget);
    el.appendChild(s);
    return () => {
      el.innerHTML = "";
    };
  }, [symbol]);

  return <div ref={ref} className="h-full w-full" />;
}
