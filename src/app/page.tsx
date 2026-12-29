import Link from "next/link";

const features = [
  ["📊", "السوق اللحظي", "مؤشرات EGX30 و70 و100 والأكثر ارتفاعًا وانخفاضًا وسيولة", "/terminal"],
  ["🧠", "تحليل فني آلي", "اتجاه وزخم ودعم ومقاومة ومؤشرات RSI وMACD لكل سهم", "/stocks"],
  ["🎯", "إشارات بالأهداف", "أسهم تحقق شروطًا فنية مع ثلاثة أهداف ووقف خسارة", "/signals"],
  ["💼", "محفظة ذكية", "سجّل أسهمك وتابع الربح والخسارة ورأيًا تحليليًا لكل سهم", "/portfolio"],
  ["🔔", "تنبيهات الأسعار", "حدّد السعر اللي يهمك وتابعه لحظة بلحظة", "/alerts"],
  ["🤖", "المساعد الذكي", "اسأل عن أي سهم أو عن حال السوق بالعربي", "/assistant"],
];

const steps = [
  ["1", "افتح المنصة", "شوف المؤشرات وحال السوق كله في شاشة واحدة"],
  ["2", "حلّل وتابع", "ادخل على أي سهم وشوف التحليل الفني الكامل"],
  ["3", "فعّل التنبيهات", "سجّل محفظتك وحدّد تنبيهات أسعارك"],
];

const faqs = [
  ["هل الأسعار لحظية؟", "الأسعار قريبة من اللحظية بتأخير حوالي 15 دقيقة عن جلسة التداول، وهي كافية للمتابعة والتحليل. قبل تنفيذ أي أمر راجع سعر الوسيط بتاعك."],
  ["هل الإشارات دي توصيات شراء؟", "لا. كل المحتوى تحليل آلي استرشادي لأغراض تعليمية فقط، وليس توصية بالشراء أو البيع. القرار والمسؤولية عليك دايمًا."],
  ["محتاج أعمل حساب؟", "لا. كل حاجة شغالة مجانًا وبدون تسجيل، والمحفظة والتنبيهات محفوظة على متصفحك."],
  ["مواعيد جلسة التداول؟", "من الأحد إلى الخميس، والجلسة المستمرة من 10:00 صباحًا حتى 2:30 ظهرًا بتوقيت القاهرة."],
];

export default function Landing() {
  return (
    <div className="space-y-14">
      {/* Hero */}
      <section className="grid items-center gap-8 rounded-3xl border border-emerald-500/20 bg-gradient-to-bl from-emerald-900/50 via-slate-900 to-slate-950 p-8 lg:grid-cols-2">
        <div>
          <span className="rounded-full bg-emerald-500/15 px-4 py-1.5 text-sm font-bold text-emerald-300">تحليل آلي لأسهم البورصة المصرية</span>
          <h1 className="mt-4 text-4xl font-black leading-snug sm:text-5xl">
            منصتك العربية
            <br />
            لمتابعة <span className="text-emerald-400">البورصة المصرية</span>
          </h1>
          <p className="mt-4 text-lg text-slate-300">أسعار، تحليل فني آلي، إشارات بالأهداف، محفظة ذكية وتنبيهات أسعار — مجانًا وبدون تسجيل.</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/terminal" className="btn !px-8 !py-3 !text-lg">افتح المنصة</Link>
            <Link href="/learn" className="rounded-xl border border-white/15 px-8 py-3 text-lg font-bold hover:bg-white/5">تعلّم البورصة</Link>
          </div>
          <div className="mt-8 grid grid-cols-2 gap-3 text-center sm:grid-cols-4">
            {[["+200", "سهم مغطى"], ["3", "مؤشرات لحظية"], ["6", "أدوات تحليل"], ["مجانًا", "بدون تسجيل"]].map(([n, l]) => (
              <div key={l} className="rounded-xl bg-white/5 p-3"><div className="text-xl font-black text-emerald-300">{n}</div><div className="text-xs text-slate-400">{l}</div></div>
            ))}
          </div>
        </div>
        {/* Mock report card */}
        <div className="card !bg-slate-950/80 shadow-2xl" dir="rtl">
          <div className="flex items-center justify-between">
            <b>تقرير صحة المحفظة</b><span className="rounded-full bg-white/10 px-3 py-1 text-xs text-slate-400">مثال توضيحي</span>
          </div>
          <div className="mt-4 rounded-xl bg-white/5 p-4">
            <div className="flex justify-between text-sm"><span className="text-slate-400">مؤشر الصحة الكلية</span><b className="text-amber-300">58/100</b></div>
            <div className="mt-2 h-2 rounded-full bg-slate-700"><div className="h-2 w-[58%] rounded-full bg-amber-400" /></div>
          </div>
          {[["COMI", "التجاري الدولي", "بنوك", "text-emerald-400", "صاعد"], ["SWDY", "السويدي إليكتريك", "صناعة", "text-emerald-400", "صاعد"], ["HRHO", "هيرميس", "خدمات مالية", "text-amber-300", "محايد"], ["TMGH", "طلعت مصطفى", "عقارات", "text-rose-400", "هابط"]].map(([s, n, sec, c, v]) => (
            <div key={s} className="flex items-center justify-between border-t border-white/5 py-2.5 text-sm">
              <div><b>{s}</b> <span className="text-slate-400">— {n}</span><div className="text-xs text-slate-500">{sec}</div></div>
              <span className={`font-bold ${c}`}>{v}</span>
            </div>
          ))}
          <p className="mt-3 rounded-xl bg-rose-500/10 p-3 text-xs text-rose-300">تنبيه: سهمان من أربعة في القطاع المالي — راجع التنويع</p>
        </div>
      </section>

      {/* Features */}
      <section>
        <h2 className="text-center text-2xl font-black">كل اللي محتاجه في مكان واحد</h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {features.map(([icon, t, d, href]) => (
            <Link key={href} href={href} className="card hover:border-emerald-400/50">
              <div className="text-3xl">{icon}</div><h3 className="mt-2 font-bold">{t}</h3><p className="text-sm text-slate-400">{d}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* Steps */}
      <section className="card !bg-gradient-to-bl !from-emerald-900/40 !to-slate-900 text-center">
        <h2 className="text-2xl font-black">ابدأ في 3 خطوات</h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          {steps.map(([n, t, d]) => (
            <div key={n} className="rounded-2xl bg-slate-950/60 p-6">
              <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-emerald-500 text-lg font-black text-slate-950">{n}</div>
              <h3 className="mt-3 font-bold">{t}</h3><p className="text-sm text-slate-400">{d}</p>
            </div>
          ))}
        </div>
        <Link href="/terminal" className="btn mt-6 inline-block !px-8 !py-3 !text-lg">افتح المنصة دلوقتي</Link>
      </section>

      {/* FAQ */}
      <section className="mx-auto max-w-3xl space-y-3">
        <h2 className="text-center text-2xl font-black">أسئلة شائعة</h2>
        {faqs.map(([q, a]) => <details key={q} className="card"><summary className="cursor-pointer font-bold">{q}</summary><p className="mt-3 text-slate-300">{a}</p></details>)}
      </section>
    </div>
  );
}
