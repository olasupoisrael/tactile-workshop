// src/components/classroom/ClassroomDashboard.tsx
// Live Supabase-backed Teacher Classroom Dashboard (low-PII, PIN-protected):
// create a school classroom (CLS-XXXXXX), generate linked WhatsApp homework drills,
// and inspect class mastery + weak-topic heatmaps in real time.
"use client";

import { useCallback, useEffect, useId, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { AppShell } from "@/components/nav/AppShell";
import { AdultFeedbackSection } from "@/components/feedback/AdultFeedbackSection";
import { TeacherHubTabs } from "@/components/nav/HubTabs";
import {
  CLASS_BANDS,
  CLASS_BAND_META,
  type ClassBand,
} from "@/lib/progress-storage";
import { useRegionPack } from "@/lib/region-packs";
import {
  createClassroom,
  fetchClassroomDashboard,
  fetchMyClassrooms,
  getSavedClassroomCode,
  isCloudSyncConfigured,
  type ClassroomDashboardData,
  type MyClassroom,
} from "@/lib/supabase-cloud";
import { useAuthSession } from "@/lib/supabase-auth";

const noopSubscribe = () => () => {};

function randomClassPin(): string {
  const bytes = new Uint8Array(8);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => (b % 36).toString(36)).join("");
}
function useSavedClassroomCode(): string {
  return useSyncExternalStore(noopSubscribe, getSavedClassroomCode, () => "");
}

export function ClassroomDashboard({ embedded = false }: { embedded?: boolean }) {
  const region = useRegionPack();
  const cloudReady = isCloudSyncConfigured();

  // Create classroom state
  const [schoolName, setSchoolName] = useState("");
  const [className, setClassName] = useState("");
  const [band, setBand] = useState<ClassBand>("sss");
  const [createPin, setCreatePin] = useState("");
  const [creating, setCreating] = useState(false);
  const [createMsg, setCreateMsg] = useState<{ kind: "ok" | "err"; text: string } | null>(null);

  // Open existing classroom state
  const savedClassCode = useSavedClassroomCode();
  const [openCodeOverride, setOpenCode] = useState<string | null>(null);
  const openCode = openCodeOverride ?? savedClassCode;
  const [openPin, setOpenPin] = useState("");
  const [loadingDash, setLoadingDash] = useState(false);
  const [openErr, setOpenErr] = useState<string | null>(null);
  const signedIn = useAuthSession() !== null;
  const [dashboard, setDashboard] = useState<ClassroomDashboardData | null>(null);

  const schoolId = useId();
  const classNameId = useId();
  const createPinId = useId();
  const openCodeId = useId();
  const openPinId = useId();

  // "My classes": every class this account owns, so a teacher can open one
  // from any phone without remembering its code. The PIN is still needed.
  const [myClasses, setMyClasses] = useState<MyClassroom[] | null>(null);
  const [myClassesErr, setMyClassesErr] = useState<string | null>(null);
  const loadMyClasses = useCallback(async () => {
    const res = await fetchMyClassrooms();
    if (res.ok) {
      setMyClasses(res.classes);
      setMyClassesErr(null);
    } else {
      setMyClassesErr(res.error);
    }
  }, []);
  useEffect(() => {
    if (!signedIn || !cloudReady) return;
    let live = true;
    void fetchMyClassrooms().then((res) => {
      if (!live) return;
      if (res.ok) {
        setMyClasses(res.classes);
        setMyClassesErr(null);
      } else {
        setMyClassesErr(res.error);
      }
    });
    return () => {
      live = false;
    };
  }, [signedIn, cloudReady]);

  function showBoard(board: ClassroomDashboardData) {
    setDashboard(board);
    window.requestAnimationFrame(() => {
      document
        .querySelector('[data-testid="classroom-live-board"]')
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }

  // A class this account owns opens with the account alone: no class PIN.
  const [openingCode, setOpeningCode] = useState<string | null>(null);
  async function pickClass(code: string) {
    setOpenCode(code);
    setOpenErr(null);
    setOpeningCode(code);
    const res = await fetchClassroomDashboard({ classCode: code, teacherPin: "" });
    setOpeningCode(null);
    if (!res.ok) {
      setOpenErr(res.error);
      return;
    }
    showBoard(res.dashboard);
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setCreateMsg(null);
    setCreating(true);
    // Signed in: the class belongs to this account and opens without a PIN,
    // so it gets a random one nobody needs to remember.
    const pinForClass = signedIn ? randomClassPin() : createPin;
    const res = await createClassroom({
      schoolName,
      className,
      band,
      regionPack: region.id,
      teacherPin: pinForClass,
    });
    setCreating(false);
    if (!res.ok) {
      setCreateMsg({ kind: "err", text: res.error });
      return;
    }
    const code = res.classroom.class_code;
    setOpenCode(code);
    setOpenPin(signedIn ? "" : createPin);
    setCreateMsg({
      kind: "ok",
      text: `Classroom ${code} created! Share drills with class code ${code}.`,
    });
    if (signedIn) void loadMyClasses();
    const dashRes = await fetchClassroomDashboard({ classCode: code, teacherPin: pinForClass });
    if (dashRes.ok) {
      showBoard(dashRes.dashboard);
    }
  }

  async function handleOpen(e: React.FormEvent) {
    e.preventDefault();
    setOpenErr(null);
    setLoadingDash(true);
    const res = await fetchClassroomDashboard({ classCode: openCode, teacherPin: openPin });
    setLoadingDash(false);
    if (!res.ok) {
      setOpenErr(res.error);
      return;
    }
    showBoard(res.dashboard);
    if (signedIn) void loadMyClasses();
  }

  const content = (
    <div className="mx-auto max-w-4xl w-full px-3 sm:px-6 py-4 sm:py-6 flex flex-col gap-5">
      {!embedded && <TeacherHubTabs active="classroom" />}

      {!cloudReady && (
        <div className="rounded-2xl border-2 border-danfo-lip bg-danfo/20 p-4 text-sm font-bold">
          Live cloud classrooms are disabled in this offline-only build. Zero-login WhatsApp drills
          and printable worksheets still work 100% offline.
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-start">
        {/* Create Classroom Card */}
        <form
          onSubmit={handleCreate}
          data-testid="classroom-create-form"
          className="rounded-2xl border-2 border-line border-b-4 border-b-line-strong bg-surface p-4 sm:p-5 flex flex-col gap-3.5"
        >
          <div>
            <span className="inline-block rounded-full bg-leaf text-chalk px-2.5 py-0.5 text-[11px] font-extrabold">
              New School Class · Low PII
            </span>
            <h1 className="font-display font-black text-lg sm:text-xl mt-1">
              Create a Live Classroom
            </h1>
            <p className="text-xs text-ink/75 mt-0.5">
              Students join by nickname only when opening your drill link — no emails or passwords.
            </p>
            <p className="text-xs font-bold text-ink/80 mt-1">
              {signedIn
                ? "Only your account can open classes you make here. No class PIN to remember."
                : "Sign in first, so only you can open this class."}
            </p>
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor={schoolId} className="text-xs font-extrabold">
              School Name
            </label>
            <input
              id={schoolId}
              name="classroom-school"
              data-testid="classroom-school-input"
              type="text"
              maxLength={64}
              required
              placeholder="e.g. Unity High School, Ikeja"
              value={schoolName}
              onChange={(e) => setSchoolName(e.target.value)}
              className="min-h-[44px] rounded-xl border-2 border-line-strong bg-surface-soft px-3 py-2 text-sm font-bold"
            />
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor={classNameId} className="text-xs font-extrabold">
              Class / Group Name
            </label>
            <input
              id={classNameId}
              name="classroom-name"
              data-testid="classroom-name-input"
              type="text"
              maxLength={48}
              required
              placeholder="e.g. SS2A Mathematics"
              value={className}
              onChange={(e) => setClassName(e.target.value)}
              className="min-h-[44px] rounded-xl border-2 border-line-strong bg-surface-soft px-3 py-2 text-sm font-bold"
            />
          </div>

          <div className="flex flex-col gap-1">
            <span className="text-xs font-extrabold">Class Band</span>
            <div className="grid grid-cols-4 gap-1.5">
              {CLASS_BANDS.map((b) => (
                <button
                  key={b}
                  type="button"
                  aria-pressed={band === b}
                  onClick={() => setBand(b)}
                  className={`min-h-[44px] rounded-xl border-2 font-display font-extrabold text-xs cursor-pointer ${
                    band === b
                      ? "border-adire-lip bg-adire text-chalk"
                      : "border-line bg-surface-soft text-ink hover:bg-danfo/25"
                  }`}
                >
                  {CLASS_BAND_META[b].short}
                </button>
              ))}
            </div>
          </div>

          {!signedIn && (
            <div className="flex flex-col gap-1">
              <label htmlFor={createPinId} className="text-xs font-extrabold">
                Teacher Secret PIN (4–12 chars)
              </label>
              <input
                id={createPinId}
                name="classroom-create-pin"
                data-testid="classroom-create-pin"
                type="password"
                maxLength={16}
                required
                placeholder="Choose a PIN you remember"
                value={createPin}
                onChange={(e) => setCreatePin(e.target.value)}
                className="min-h-[44px] rounded-xl border-2 border-line-strong bg-surface-soft px-3 py-2 text-sm font-bold font-mono"
              />
            </div>
          )}

          {createMsg && (
            <p
              role="status"
              data-testid="classroom-create-status"
              className={`rounded-xl px-3 py-2 text-xs font-bold ${
                createMsg.kind === "ok" ? "bg-leaf text-chalk" : "bg-laterite text-chalk"
              }`}
            >
              {createMsg.text}
            </p>
          )}

          <button
            type="submit"
            disabled={creating || !cloudReady}
            data-testid="classroom-create-submit"
            className="min-h-[48px] rounded-2xl border-2 border-danfo-lip border-b-4 bg-danfo text-ink px-4 py-2.5 font-display font-extrabold text-sm cursor-pointer hover:bg-ankara hover:border-ankara-lip disabled:opacity-50"
          >
            {creating ? "Creating..." : "Create Classroom"}
          </button>
        </form>

        {/* Open Existing Dashboard Card */}
        <form
          onSubmit={handleOpen}
          data-testid="classroom-open-form"
          className="rounded-2xl border-2 border-adire-lip border-b-4 bg-adire text-chalk p-4 sm:p-5 flex flex-col gap-3.5"
        >
          <div>
            <span className="inline-block rounded-full bg-danfo text-ink px-2.5 py-0.5 text-[11px] font-extrabold">
              Teacher Portal
            </span>
            <h2 className="font-display font-black text-lg sm:text-xl mt-1">
              Open Class Dashboard
            </h2>
            <p className="text-xs text-chalk/85 mt-0.5">
              {signedIn
                ? "Tap one of your classes to see live homework scores and weak topics."
                : "Enter your classroom code and Teacher PIN to review live homework submissions and weak-topic hotspots."}
            </p>
          </div>

          {signedIn && cloudReady && (
            <div data-testid="classroom-my-classes" className="flex flex-col gap-1.5">
              <p className="text-xs font-extrabold text-danfo">My classes</p>
              {myClasses === null && !myClassesErr && (
                <p className="text-xs font-bold text-chalk/80">Loading your classes...</p>
              )}
              {myClassesErr && myClasses === null && (
                <p className="text-xs font-bold text-chalk/80">{myClassesErr}</p>
              )}
              {myClasses && myClasses.length === 0 && (
                <p className="text-xs font-bold text-chalk/80">
                  Classes you create while signed in will show here.
                </p>
              )}
              {myClasses && myClasses.length > 0 && (
                <ul className="flex flex-col gap-1.5 max-h-56 overflow-y-auto">
                  {myClasses.map((c) => {
                    const picked = c.class_code === openCode;
                    return (
                      <li key={c.class_code}>
                        <button
                          type="button"
                          onClick={() => void pickClass(c.class_code)}
                          disabled={openingCode !== null}
                          aria-pressed={picked}
                          data-testid="classroom-my-class"
                          className={`w-full min-h-[44px] rounded-xl border-2 px-3 py-2 text-left cursor-pointer disabled:cursor-wait flex items-center justify-between gap-2 ${
                            picked
                              ? "border-danfo-lip bg-danfo text-ink"
                              : "border-line bg-surface text-ink hover:border-danfo-lip"
                          }`}
                        >
                          <span className="min-w-0">
                            <span className="block font-display font-extrabold text-sm truncate">
                              {c.class_name}
                            </span>
                            <span className="block text-[11px] font-bold opacity-75 truncate">
                              {c.school_name}
                            </span>
                          </span>
                          <span className="shrink-0 text-right">
                            <span className="block font-mono text-xs font-bold">
                              {openingCode === c.class_code ? "Opening..." : c.class_code}
                            </span>
                            <span className="block text-[11px] font-bold opacity-75">
                              {CLASS_BAND_META[c.class_band]?.short ?? ""}
                            </span>
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
              <p className="text-xs font-bold text-chalk/80 mt-2 border-t-2 border-chalk/20 pt-3">
                Class not in your list? Enter its code and Teacher PIN once to add it.
              </p>
            </div>
          )}

          <div className="flex flex-col gap-1">
            <label htmlFor={openCodeId} className="text-xs font-extrabold text-danfo">
              Classroom Code
            </label>
            <input
              id={openCodeId}
              name="classroom-open-code"
              data-testid="classroom-open-code"
              type="text"
              maxLength={12}
              required
              placeholder="CLS-XXXXXX"
              value={openCode}
              onChange={(e) => setOpenCode(e.target.value.toUpperCase())}
              className="min-h-[44px] rounded-xl border-2 border-line bg-surface text-ink px-3 py-2 text-sm font-bold font-mono uppercase"
            />
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor={openPinId} className="text-xs font-extrabold text-danfo">
              Teacher PIN
            </label>
            <input
              id={openPinId}
              name="classroom-open-pin"
              data-testid="classroom-open-pin"
              type="password"
              maxLength={16}
              required
              placeholder="Enter Teacher PIN"
              value={openPin}
              onChange={(e) => setOpenPin(e.target.value)}
              className="min-h-[44px] rounded-xl border-2 border-line bg-surface text-ink px-3 py-2 text-sm font-bold font-mono"
            />
          </div>

          {openErr && (
            <p role="alert" className="rounded-xl bg-laterite text-chalk px-3 py-2 text-xs font-bold">
              {openErr}
            </p>
          )}

          <button
            type="submit"
            disabled={loadingDash || !cloudReady}
            data-testid="classroom-open-submit"
            className="min-h-[48px] rounded-2xl border-2 border-leaf-lip border-b-4 bg-leaf text-chalk px-4 py-2.5 font-display font-extrabold text-sm cursor-pointer hover:bg-danfo hover:border-danfo-lip hover:text-ink disabled:opacity-50"
          >
            {loadingDash ? "Loading..." : "View Live Scores"}
          </button>
        </form>
      </div>

      {/* Live Classroom Results View */}
      {dashboard && (
        <section
          data-testid="classroom-live-board"
          className="scroll-mt-24 lg:scroll-mt-6 rounded-2xl border-2 border-line border-b-4 border-b-line-strong bg-surface p-4 sm:p-6 flex flex-col gap-4"
        >
          <div className="flex flex-wrap items-start justify-between gap-3 border-b-2 border-line pb-3">
            <div>
              <span className="rounded-full bg-danfo text-ink px-2.5 py-0.5 font-mono text-xs font-bold">
                {dashboard.classroom.class_code} · {CLASS_BAND_META[dashboard.classroom.class_band].short}
              </span>
              <h2 className="font-display font-black text-xl sm:text-2xl mt-1">
                {dashboard.classroom.class_name}
              </h2>
              <p className="text-xs font-bold text-ink/70">
                {dashboard.classroom.school_name}
              </p>
            </div>
            <Link
              href={`/drill?class=${encodeURIComponent(dashboard.classroom.class_code)}`}
              data-testid="classroom-assign-drill-link"
              className="min-h-[44px] rounded-2xl border-2 border-adire-lip border-b-4 bg-adire text-chalk px-4 py-2 font-display font-extrabold text-xs inline-flex items-center hover:bg-danfo hover:border-danfo-lip hover:text-ink"
            >
              Build Drill for {dashboard.classroom.class_code} &rarr;
            </Link>
          </div>

          <dl className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
            <div className="rounded-2xl border border-line bg-surface-soft p-3.5">
              <dt className="text-xs font-bold text-ink/65">Submissions</dt>
              <dd className="font-display font-black text-2xl">{dashboard.summary.submission_count}</dd>
            </div>
            <div className="rounded-2xl border border-line bg-leaf/12 p-3.5">
              <dt className="text-xs font-bold text-ink/65">Class Average</dt>
              <dd className="font-display font-black text-2xl">{dashboard.summary.avg_accuracy_pct}%</dd>
            </div>
            <div className="col-span-2 sm:col-span-1 rounded-2xl border border-line bg-ankara/12 p-3.5">
              <dt className="text-xs font-bold text-ink/65">Top Weak Spot</dt>
              <dd className="font-display font-extrabold text-base truncate mt-1">
                {dashboard.summary.top_weak_topics[0]?.topic ?? "None yet"}
              </dd>
            </div>
          </dl>

          {dashboard.summary.top_weak_topics.length > 0 && (
            <div className="flex flex-col gap-2">
              <h3 className="font-display font-extrabold text-base">Class Weak-Topic Hotspots</h3>
              <div className="flex flex-wrap gap-2">
                {dashboard.summary.top_weak_topics.map((wt) => (
                  <span
                    key={wt.topic}
                    className="rounded-full border border-laterite-lip bg-laterite/12 px-3 py-1 font-mono text-xs font-bold"
                  >
                    {wt.topic} ({wt.misses}x)
                  </span>
                ))}
              </div>
            </div>
          )}

          <div className="flex flex-col gap-2">
            <h3 className="font-display font-extrabold text-base">Recent Student Submissions</h3>
            {dashboard.submissions.length === 0 ? (
              <p className="text-sm text-ink/75">
                No submissions yet. Build a drill linked to{" "}
                <strong>{dashboard.classroom.class_code}</strong> and drop the link in your class
                WhatsApp group.
              </p>
            ) : (
              <div className="overflow-x-auto rounded-2xl border-2 border-line">
                <table className="w-full text-left font-mono text-xs">
                  <thead className="bg-adire text-chalk">
                    <tr>
                      <th className="px-3 py-2.5">Student</th>
                      <th className="px-3 py-2.5">Task</th>
                      <th className="px-3 py-2.5">Score</th>
                      <th className="px-3 py-2.5">Receipt</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line">
                    {dashboard.submissions.map((s) => (
                      <tr key={s.id} className="bg-surface">
                        <td className="px-3 py-2 font-bold">{s.student_alias}</td>
                        <td className="px-3 py-2">{s.drill_title}</td>
                        <td className="px-3 py-2 font-bold">
                          {s.score}/{s.total} ({s.accuracy_pct}%)
                        </td>
                        <td className="px-3 py-2">{s.receipt_code}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </section>
      )}

      <AdultFeedbackSection audience="teacher" />
    </div>
  );

  if (embedded) return content;

  return <AppShell active="teachers">{content}</AppShell>;
}
