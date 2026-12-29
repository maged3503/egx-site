import Chat from "@/components/Chat";
export const metadata = { title: "المساعد الذكي" };
export default function Page() {
  return <div className="mx-auto max-w-3xl space-y-4"><h1 className="text-2xl font-black">🤖 المساعد الذكي</h1><Chat /></div>;
}
