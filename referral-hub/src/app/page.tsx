import Link from "next/link";
import { Activity, ArrowRight } from "lucide-react";
import { IS_DEMO } from "@/lib/demo";

const PORTFOLIO_URL = process.env.NEXT_PUBLIC_PORTFOLIO_URL || "https://jaeferkemal.pro.et";

// The route a referral travels. Each stop is a role in the system.
const ROUTE = [
  {
    place: "Referring hospital",
    role: "Doctor",
    title: "Writes the referral",
    body: "Patient details, ICD-10 diagnosis, vitals, condition and any test results, in one structured form instead of a handwritten letter.",
  },
  {
    place: "Referring hospital",
    role: "Liaison officer",
    title: "Checks it and sends it",
    body: "Works through a short checklist. If something is missing, the referral goes back to the doctor with a note. If not, it goes to the receiving hospital.",
  },
  {
    place: "Receiving hospital",
    role: "Specialist",
    title: "Decides",
    body: "Reads the case with an AI urgency score beside it, then accepts, declines with a reason, or redirects the patient to a hospital that can take them.",
  },
  {
    place: "Receiving hospital",
    role: "Department head",
    title: "Books the visit",
    body: "Accepted patients are scheduled against the department's daily capacity, most urgent first. Emergencies can be booked straight away.",
  },
  {
    place: "Receiving hospital",
    role: "Reception",
    title: "Checks the patient in",
    body: "Marks the patient as arrived and assigns the treating doctor. The doctor who referred them can follow every step.",
  },
];

const ROLES = [
  { role: "Referring doctor", does: "Creates referrals and follows each patient to the end." },
  { role: "Liaison officer", does: "Checks referrals before they leave the hospital." },
  { role: "Receiving specialist", does: "Accepts, declines or redirects, with the AI urgency score." },
  { role: "Department head", does: "Sets daily capacity and runs the schedule." },
  { role: "Receptionist", does: "Checks patients in and assigns their doctor." },
  { role: "Hospital admin", does: "Manages staff accounts and reads the activity log." },
  { role: "Ministry analyst", does: "Sees referrals across every hospital and region." },
];

// Rows for the queue preview; the same fictional patients as the demo data.
const QUEUE_PREVIEW = [
  { score: 90, name: "Rahel Ayele", condition: "Critical", status: "Arrived", when: "Today" },
  { score: 53, name: "Bethlehem Mengistu", condition: "Urgent", status: "Scheduled", when: "17 Dec" },
  { score: 33, name: "Almaz Tefera", condition: "Stable", status: "Scheduled", when: "17 Dec" },
  { score: 21, name: "Kidus Negash", condition: "Stable", status: "Scheduled", when: "16 Dec" },
];

function scoreClass(score: number) {
  if (score >= 75) return "bg-red-600 text-white";
  if (score >= 40) return "bg-amber-100 text-amber-900 dark:bg-amber-900/50 dark:text-amber-100";
  return "bg-muted text-foreground";
}

function QueuePreview() {
  return (
    <figure className="w-full max-w-xl rounded-2xl border border-border bg-card shadow-[0_1px_0_rgba(0,0,0,0.04),0_24px_48px_-24px_rgba(16,40,40,0.25)]">
      <div className="flex items-center justify-between border-b border-border px-5 py-3.5">
        <div>
          <p className="text-sm font-semibold text-foreground">Triage queue</p>
          <p className="text-xs text-muted-foreground">Cardiology, Tikur Anbessa Specialized Hospital</p>
        </div>
        <span className="rounded-full border border-border px-2.5 py-0.5 text-xs text-muted-foreground">Highest score first</span>
      </div>
      <table className="w-full text-sm">
        <thead className="sr-only">
          <tr>
            <th>AI urgency score</th>
            <th>Patient</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {QUEUE_PREVIEW.map((row) => (
            <tr key={row.name}>
              <td className="w-16 py-3 pl-5">
                <span className={`inline-flex w-10 justify-center rounded-md py-0.5 text-sm font-semibold tabular-nums ${scoreClass(row.score)}`}>
                  {row.score}
                </span>
              </td>
              <td className="py-3 pr-2">
                <span className="block font-medium text-foreground">{row.name}</span>
                <span className="text-xs text-muted-foreground">{row.condition} when referred</span>
              </td>
              <td className="py-3 pr-5 text-right">
                <span className="block text-foreground">{row.status}</span>
                <span className="text-xs text-muted-foreground">{row.when}</span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <figcaption className="border-t border-border px-5 py-3 text-xs text-muted-foreground">
        From the demo. Every patient in it is fictional.
      </figcaption>
    </figure>
  );
}

export default function LandingPage() {
  const primaryLabel = IS_DEMO ? "Try the demo" : "Sign in";

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* ── Navigation ─────────────────────────────────────────────── */}
      <header className="sticky top-0 z-40 border-b border-border bg-background/90 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-5">
          <Link href="/" className="flex shrink-0 items-center gap-2">
            <Activity className="h-5 w-5 text-primary" aria-hidden="true" />
            <span className="text-base font-semibold">Referral Hub</span>
          </Link>
          <nav aria-label="Page sections" className="hidden items-center gap-8 text-sm text-muted-foreground md:flex">
            <a href="#how-it-works" className="inline-flex items-center hover:text-foreground">How it works</a>
            <a href="#roles" className="inline-flex items-center hover:text-foreground">Who uses it</a>
            <a href="#about" className="inline-flex items-center hover:text-foreground">About</a>
          </nav>
          <div className="flex shrink-0 items-center gap-2">
            {IS_DEMO && (
              <Link href="/login" className="hidden rounded-full px-3 py-2 text-sm font-medium text-foreground hover:bg-muted sm:inline-flex">
                Sign in
              </Link>
            )}
            <Link
              href="/login"
              className="inline-flex items-center gap-1.5 rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90"
            >
              {primaryLabel}
            </Link>
          </div>
        </div>
      </header>

      <main>
        {/* ── Hero ───────────────────────────────────────────────────── */}
        <section className="mx-auto grid max-w-6xl items-center gap-12 px-5 pb-20 pt-14 lg:grid-cols-[1.05fr_1fr] lg:pt-20">
          <div>
            <h1 className="text-[2.5rem] font-semibold leading-[1.08] tracking-[-0.025em] text-foreground sm:text-5xl lg:text-[3.5rem]">
              Send a patient to the right hospital, and know where they are.
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted-foreground">
              Referral Hub replaces phone calls and paper letters between hospitals in Ethiopia. The referral, the
              decision, the appointment and the arrival all happen in one place, with the most urgent patients first.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                href="/login"
                className="inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 text-base font-semibold text-primary-foreground hover:opacity-90"
              >
                {primaryLabel}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <a href="#how-it-works" className="rounded-full px-4 py-3 text-base font-medium text-foreground hover:bg-muted">
                See how it works
              </a>
            </div>
            {IS_DEMO && (
              <p className="mt-4 text-sm text-muted-foreground">
                Pick any of the seven roles. No account needed, and nothing you click changes the data.
              </p>
            )}
          </div>
          <div className="flex justify-center lg:justify-end">
            <QueuePreview />
          </div>
        </section>

        {/* ── The route ──────────────────────────────────────────────── */}
        <section id="how-it-works" className="scroll-mt-20 border-t border-border bg-muted/40">
          <div className="mx-auto max-w-6xl px-5 py-20">
            <div className="max-w-2xl">
              <h2 className="text-3xl font-semibold tracking-tight">From referral to appointment</h2>
              <p className="mt-3 text-lg text-muted-foreground">
                Five people handle a referral. Each one sees only their step, and everyone can see where the patient is.
              </p>
            </div>

            <ol className="route mt-14 grid gap-10 lg:grid-cols-5 lg:gap-6">
              {ROUTE.map((stop, i) => (
                <li key={stop.role} className="route-stop relative pl-10 lg:pl-0 lg:pt-12">
                  <span
                    aria-hidden="true"
                    className="route-node absolute left-0 top-0.5 flex h-7 w-7 items-center justify-center rounded-full border-2 border-primary bg-background text-xs font-semibold text-primary lg:top-0"
                  >
                    {i + 1}
                  </span>
                  <p className="text-xs font-medium text-muted-foreground">{stop.place}</p>
                  <h3 className="mt-1 text-lg font-semibold leading-snug text-foreground">
                    {stop.role} <span className="font-normal text-muted-foreground">{stop.title.toLowerCase()}</span>
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{stop.body}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* ── What changes ───────────────────────────────────────────── */}
        <section className="mx-auto max-w-6xl px-5 py-20">
          <h2 className="max-w-2xl text-3xl font-semibold tracking-tight">What changes for a hospital</h2>
          <div className="mt-10 grid gap-10 md:grid-cols-3">
            <div className="border-t-2 border-foreground pt-5">
              <h3 className="text-lg font-semibold">Nobody chases a referral by phone</h3>
              <p className="mt-2 text-muted-foreground">
                Every referral has a status the doctor, the liaison officer and the receiving team can all see. Questions
                go in the referral&apos;s own chat.
              </p>
            </div>
            <div className="border-t-2 border-foreground pt-5">
              <h3 className="text-lg font-semibold">Urgent patients go first</h3>
              <p className="mt-2 text-muted-foreground">
                An AI model scores each referral from its vitals and diagnosis. The specialist always makes the call and
                can change the score.
              </p>
            </div>
            <div className="border-t-2 border-foreground pt-5">
              <h3 className="text-lg font-semibold">Capacity is planned, not guessed</h3>
              <p className="mt-2 text-muted-foreground">
                Departments set how many patients they can see each day, and scheduling never books past it unless
                someone chooses to.
              </p>
            </div>
          </div>
        </section>

        {/* ── Roles ──────────────────────────────────────────────────── */}
        <section id="roles" className="scroll-mt-20 border-t border-border">
          <div className="mx-auto grid max-w-6xl gap-10 px-5 py-20 lg:grid-cols-[1fr_1.4fr]">
            <div>
              <h2 className="text-3xl font-semibold tracking-tight">One system, seven roles</h2>
              <p className="mt-3 text-lg text-muted-foreground">
                Each person signs in to the screens their job needs, and nothing else.
              </p>
              {IS_DEMO && (
                <Link
                  href="/login"
                  className="mt-6 inline-flex items-center gap-2 rounded-full border border-border px-5 py-2.5 text-sm font-semibold hover:bg-muted"
                >
                  Try any role in the demo
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              )}
            </div>
            <dl className="divide-y divide-border border-y border-border">
              {ROLES.map((r) => (
                <div key={r.role} className="grid gap-1 py-4 sm:grid-cols-[12rem_1fr] sm:gap-6">
                  <dt className="font-semibold text-foreground">{r.role}</dt>
                  <dd className="text-muted-foreground">{r.does}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        {/* ── About ──────────────────────────────────────────────────── */}
        <section id="about" className="scroll-mt-20 bg-foreground text-background">
          <div className="mx-auto grid max-w-6xl gap-10 px-5 py-16 md:grid-cols-[1.4fr_1fr] md:items-end">
            <div>
              <h2 className="text-2xl font-semibold tracking-tight">About this project</h2>
              <p className="mt-3 max-w-2xl leading-relaxed opacity-80">
                Referral Hub was built as a university capstone project for the Ethiopian hospital referral network. It
                includes ICD-10 diagnosis search with over 73,000 codes, encrypted patient records, optional sign-in
                codes by email or SMS, and an urgency model trained for this project. It is not affiliated with the Ministry of
                Health.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 md:justify-end">
              <Link
                href="/login"
                className="inline-flex items-center gap-2 rounded-full bg-background px-5 py-2.5 text-sm font-semibold text-foreground hover:opacity-90"
              >
                {primaryLabel}
              </Link>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-border">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-5 py-8 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 Referral Hub. A university capstone project, not affiliated with the Ministry of Health.</p>
          {IS_DEMO && (
            <p>
              Demo hosted by{" "}
              <a href={PORTFOLIO_URL} className="font-medium text-foreground underline-offset-4 hover:underline">
                Jaefer Kemal
              </a>
            </p>
          )}
        </div>
      </footer>
    </div>
  );
}
