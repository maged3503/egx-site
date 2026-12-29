import Link from "next/link";
export default function NotFound() {
  return <div className="card text-center"><h1 className="text-xl font-bold">الصفحة أو السهم غير موجود</h1><Link href="/stocks" className="text-emerald-400 underline">كل الأسهم</Link></div>;
}
