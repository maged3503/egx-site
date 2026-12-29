"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

const siteLinks = [["/", "الرئيسية"], ["/terminal", "السوق اليوم"], ["/stocks", "الأسهم"], ["/signals", "الإشارات"], ["/learn", "تعلّم"]];
const appLinks = [["/terminal", "المنصة"], ["/stocks", "الأسهم"], ["/signals", "الإشارات"], ["/portfolio", "محفظتي"], ["/alerts", "التنبيهات"], ["/assistant", "المساعد الذكي"], ["/learn", "تعلّم"]];

export default function Nav() {
  const path = usePathname();
  if (path === "/") {
    return (
      <header className="sticky top-0 z-20 border-b border-white/10 bg-slate-950/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3">
          <Link href="/" className="text-xl font-black">📈 بورصة <span className="text-emerald-400">بوت</span></Link>
          <nav className="flex flex-1 gap-1 overflow-x-auto text-sm">
            {siteLinks.map(([href, label]) => (
              <Link key={href} href={href} className={`whitespace-nowrap rounded-lg px-3 py-1.5 ${path === href ? "bg-emerald-500/15 text-emerald-300" : "text-slate-300 hover:bg-white/5"}`}>{label}</Link>
            ))}
          </nav>
          <Link href="/terminal" className="btn !py-2">افتح المنصة</Link>
        </div>
      </header>
    );
  }
  return (
    <header className="sticky top-0 z-20 border-b border-white/10 bg-slate-950/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3">
        <Link href="/" className="text-xl font-black">📈 بورصة <span className="text-emerald-400">بوت</span></Link>
        <nav className="flex gap-1 overflow-x-auto text-sm">
          {appLinks.map(([href, label]) => {
            const on = path === href || (href !== "/terminal" && path.startsWith(href));
            return <Link key={href} href={href} className={`whitespace-nowrap rounded-lg px-3 py-1.5 ${on ? "bg-emerald-500/15 text-emerald-300" : "text-slate-300 hover:bg-white/5"}`}>{label}</Link>;
          })}
        </nav>
      </div>
    </header>
  );
}
