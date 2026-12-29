import type { Metadata } from "next";
import type { ReactNode } from "react";
import Link from "next/link";
import Nav from "@/components/Nav";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "بورصة بوت — تحليل أسهم البورصة المصرية", template: "%s | بورصة بوت" },
  description: "أسعار وتحليل فني آلي لأسهم البورصة المصرية: إشارات، محفظة، تنبيهات ومساعد ذكي.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ar" dir="rtl">
      <head>
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700;900&display=swap" />
      </head>
      <body className="min-h-screen bg-slate-950 text-slate-100 antialiased">
        <Nav />
        <main className="mx-auto max-w-6xl px-4 py-8">{children}</main>
        <footer className="border-t border-white/10 py-8 text-center text-sm text-slate-500">
          <p>الأسعار متأخرة حوالي 15 دقيقة. المحتوى تعليمي وتحليلي فقط وليس نصيحة استثمارية أو توصية بالشراء أو البيع.</p>
          <p className="mt-2">المصادر: TradingView و Yahoo Finance · <Link href="/learn" className="underline">تعلّم البورصة</Link></p>
        </footer>
      </body>
    </html>
  );
}
