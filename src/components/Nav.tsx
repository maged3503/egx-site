"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [["/", "السوق"], ["/terminal", "🖥️ المنصة"], ["/stocks", "الأسهم"], ["/signals", "الإشارات"], ["/portfolio", "محفظتي"], ["/alerts", "التنبيهات"], ["/assistant", "المساعد الذكي"], ["/learn", "تعلّم"]];

export default function Nav() {
  const path = usePathname();
  return (
    <header className="sticky top-0 z-20 border-b border-white/10 bg-slate-950/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3">
        <Link href="/" className="text-xl font-black">📈 بورصة <span className="text-emerald-400">بوت</span></Link>
        <nav className="flex gap-1 overflow-x-auto text-sm">
          {links.map(([href, label]) => {
            const on = href === "/" ? path === "/" : path.startsWith(href);
            return <Link key={href} href={href} className={`whitespace-nowrap rounded-lg px-3 py-1.5 ${on ? "bg-emerald-500/15 text-emerald-300" : "text-slate-300 hover:bg-white/5"}`}>{label}</Link>;
          })}
        </nav>
      </div>
    </header>
  );
}
