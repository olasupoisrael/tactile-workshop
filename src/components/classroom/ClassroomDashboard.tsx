// src/components/classroom/ClassroomDashboard.tsx
// Live Supabase-backed Teacher Classroom Dashboard (low-PII, PIN-protected):
// create a school classroom (CLS-XXXXXX), generate linked WhatsApp homework drills,
// and inspect class mastery + weak-topic heatmaps in real time.
"use client";

import { useId, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { BrandLogo } from "@/components/brand/BrandLogo";
import { SettingsMenu } from "@/components/nav/SettingsMenu";
import {
  CLASS_BANDS,
  CLASS_BAND_META,
  type ClassBand,
} from "@/lib/progress-storage";
import { useRegionPack } from "@/lib/region-packs";
import {
  createClassroom,
  fetchClassroomDashboard,
  getSavedClassroomCode,
  isCloudSyncConfigured,
  type ClassroomDashboardData,
} from "@/lib/supabase-cloud";

const noopSubscribe = () => () => {};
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
  const [dashboard, setDashboard] = useState<ClassroomDashboardData | null>(null);

  const schoolId = useId();
  const classNameId = useId();
  const createPinId = useId();
  const openCodeId = useId();
  const openPinId = useId();

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setCreateMsg(null);
    setCreating(true);
    const res = await createClassroom({
      schoolName,
      className,
      band,
      regionPack: region.id,
      teacherPin: createPin,
    });
    setCreating(false);
    if (!res.ok) {
      setCreateMsg({ kind: "err", text: res.error });
      return;
    }
    const code = res.classroom.class_code;
    setOpenCode(code);
    setOpenPin(createPin);
    setCreateMsg({
      kind: "ok",
      text: `Classroom ${code} created! Share drills with class code ${code}.`,
    });
    // Automatically open the freshly created classroom dashboard
    const dashRes = await fetchClassroomDashboard({ classCode: code, teacherPin: createPin });
    if (dashRes.ok) {
      setDashboard(dashRes.dashboard);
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
    setDashboard(res.dashboard);
  }

  const content = (
    <div className="mx-auto max-w-4xl w-full px-3 sm:px-6 py-5 flex flex-col gap-5">
      {!cloudReady && (
        <div className="rounded-xl border-2 border-ink bg-danfo/30 p-3.5 text-sm font-bold">
          Live cloud classrooms are disabled in this offline-only build. Zero-login WhatsApp drills
          still work 100% offline.
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-start">
        {/* Create Classroom Card */}
        <form
          onSubmit={handleCreate}
          data-testid="classroom-create-form"
          className="rounded-2xl border-2 border-ink border-b-4 bg-chalk p-4 sm:p-5 flex flex-col gap-3.5"
        >
          <div>
            <span className="inline-block rounded-full border-2 border-ink bg-leaf text-chalk px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase">
              New School Class · Low PII
            </span>
            <h2 className="font-display text-lg sm:text-xl mt-1">Create a Live Classroom</h2>
            <p className="text-xs text-ink/80 mt-0.5">
              Students join by nickname only when opening your drill link — no emails or passwords.
            </p>
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor={schoolId} className="font-mono text-xs font-bold uppercase">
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
              className="min-h-[44px] rounded-xl border-2 border-ink bg-chalk px-3 py-2 text-sm font-bold"
            />
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor={classNameId} className="font-mono text-xs font-bold uppercase">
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
              className="min-h-[44px] rounded-xl border-2 border-ink bg-chalk px-3 py-2 text-sm font-bold"
            />
          </div>

          <div className="flex flex-col gap-1">
            <span className="font-mono text-xs font-bold uppercase">Class Band</span>
            <div className="grid grid-cols-4 gap-1.5">
              {CLASS_BANDS.map((b) => (
                <button
                  key={b}
                  type="button"
                  aria-pressed={band === b}
                  onClick={() => setBand(b)}
                  className={`min-h-[44px] rounded-xl border-2 border-ink font-mono text-xs font-bold cursor-pointer ${
                    band === b ? "bg-adire text-chalk" : "bg-chalk text-ink hover:bg-danfo/30"
                  }`}
                >
                  {CLASS_BAND_META[b].short}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor={createPinId} className="font-mono text-xs font-bold uppercase">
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
              className="min-h-[44px] rounded-xl border-2 border-ink bg-chalk px-3 py-2 text-sm font-bold font-mono"
            />
          </div>

          {createMsg && (
            <p
              role="status"
              data-testid="classroom-create-status"
              className={`rounded-xl border-2 border-ink px-3 py-2 text-xs font-bold ${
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
            className="min-h-[48px] rounded-xl border-2 border-ink border-b-4 bg-danfo text-ink px-4 py-2.5 font-display text-sm uppercase cursor-pointer hover:bg-ankara disabled:opacity-50"
          >
            {creating ? "Creating..." : "Create Classroom"}
          </button>
        </form>

        {/* Open Existing Dashboard Card */}
        <form
          onSubmit={handleOpen}
          data-testid="classroom-open-form"
          className="rounded-2xl border-2 border-ink border-b-4 bg-adire text-chalk p-4 sm:p-5 flex flex-col gap-3.5"
        >
          <div>
            <span className="inline-block rounded-full border-2 border-ink bg-danfo text-ink px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase">
              Teacher Portal
            </span>
            <h2 className="font-display text-lg sm:text-xl mt-1">Open Class Dashboard</h2>
            <p className="text-xs text-chalk/85 mt-0.5">
              Enter your classroom code and Teacher PIN to review live homework submissions and
              weak-topic hotspots.
            </p>
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor={openCodeId} className="font-mono text-xs font-bold uppercase text-danfo">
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
              className="min-h-[44px] rounded-xl border-2 border-ink bg-chalk text-ink px-3 py-2 text-sm font-bold font-mono uppercase"
            />
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor={openPinId} className="font-mono text-xs font-bold uppercase text-danfo">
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
              className="min-h-[44px] rounded-xl border-2 border-ink bg-chalk text-ink px-3 py-2 text-sm font-bold font-mono"
            />
          </div>

          {openErr && (
            <p role="alert" className="rounded-xl border-2 border-ink bg-laterite text-chalk px-3 py-2 text-xs font-bold">
              {openErr}
            </p>
          )}

          <button
            type="submit"
            disabled={loadingDash || !cloudReady}
            data-testid="classroom-open-submit"
            className="min-h-[48px] rounded-xl border-2 border-ink border-b-4 bg-leaf text-chalk px-4 py-2.5 font-display text-sm uppercase cursor-pointer hover:bg-danfo hover:text-ink disabled:opacity-50"
          >
            {loadingDash ? "Loading..." : "View Live Scores"}
          </button>
        </form>
      </div>

      {/* Live Classroom Results View */}
      {dashboard && (
        <section
          data-testid="classroom-live-board"
          className="rounded-2xl border-2 border-ink border-b-4 bg-chalk p-4 sm:p-6 flex flex-col gap-4"
        >
          <div className="flex flex-wrap items-start justify-between gap-3 border-b-2 border-ink/15 pb-3">
            <div>
              <span className="rounded-full border-2 border-ink bg-danfo text-ink px-2.5 py-0.5 font-mono text-xs font-bold uppercase">
                {dashboard.classroom.class_code} · {CLASS_BAND_META[dashboard.classroom.class_band].short}
              </span>
              <h2 className="font-display text-xl sm:text-2xl mt-1">
                {dashboard.classroom.class_name}
              </h2>
              <p className="font-mono text-xs font-bold text-ink/75">
                {dashboard.classroom.school_name}
              </p>
            </div>
            <Link
              href={`/drill?class=${encodeURIComponent(dashboard.classroom.class_code)}`}
              data-testid="classroom-assign-drill-link"
              className="min-h-[44px] rounded-xl border-2 border-ink border-b-4 bg-adire text-chalk px-4 py-2 font-mono text-xs font-bold uppercase inline-flex items-center hover:bg-danfo hover:text-ink"
            >
              Build Drill for {dashboard.classroom.class_code} &rarr;
            </Link>
          </div>

          <dl className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
            <div className="rounded-xl border-2 border-ink bg-danfo/20 p-3">
              <dt className="font-mono text-[11px] font-bold uppercase text-ink/75">Submissions</dt>
              <dd className="font-display text-2xl">{dashboard.summary.submission_count}</dd>
            </div>
            <div className="rounded-xl border-2 border-ink bg-leaf/15 p-3">
              <dt className="font-mono text-[11px] font-bold uppercase text-ink/75">Class Average</dt>
              <dd className="font-display text-2xl">{dashboard.summary.avg_accuracy_pct}%</dd>
            </div>
            <div className="col-span-2 sm:col-span-1 rounded-xl border-2 border-ink bg-ankara/15 p-3">
              <dt className="font-mono text-[11px] font-bold uppercase text-ink/75">Top Weak Spot</dt>
              <dd className="font-display text-base truncate mt-1">
                {dashboard.summary.top_weak_topics[0]?.topic ?? "None yet"}
              </dd>
            </div>
          </dl>

          {dashboard.summary.top_weak_topics.length > 0 && (
            <div className="flex flex-col gap-2">
              <h3 className="font-display text-base">Class Weak-Topic Hotspots</h3>
              <div className="flex flex-wrap gap-2">
                {dashboard.summary.top_weak_topics.map((wt) => (
                  <span
                    key={wt.topic}
                    className="rounded-full border-2 border-ink bg-laterite/15 px-3 py-1 font-mono text-xs font-bold"
                  >
                    {wt.topic} ({wt.misses}x)
                  </span>
                ))}
              </div>
            </div>
          )}

          <div className="flex flex-col gap-2">
            <h3 className="font-display text-base">Recent Student Submissions</h3>
            {dashboard.submissions.length === 0 ? (
              <p className="text-sm text-ink/80">
                No submissions yet. Build a drill linked to{" "}
                <strong>{dashboard.classroom.class_code}</strong> and drop the link in your class
                WhatsApp group.
              </p>
            ) : (
              <div className="overflow-x-auto rounded-xl border-2 border-ink">
                <table className="w-full text-left font-mono text-xs">
                  <thead className="bg-ink text-danfo uppercase">
                    <tr>
                      <th className="px-3 py-2">Student</th>
                      <th className="px-3 py-2">Task</th>
                      <th className="px-3 py-2">Score</th>
                      <th className="px-3 py-2">Receipt</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y-2 divide-ink/15">
                    {dashboard.submissions.map((s) => (
                      <tr key={s.id} className="bg-chalk">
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
    </div>
  );

  if (embedded) return content;

  return (
    <main id="main-content" tabIndex={-1} className="min-h-screen bg-chalk text-ink flex flex-col">
      <header className="border-b-4 border-ink bg-adire text-chalk">
        <div className="mx-auto max-w-4xl px-3 sm:px-6 py-2.5 flex items-center justify-between gap-2">
          <Link
            href="/"
            className="min-h-[44px] rounded-xl border-2 border-chalk/50 bg-ink/40 text-chalk px-3 py-1.5 font-mono text-xs font-bold uppercase inline-flex items-center gap-1.5 hover:bg-danfo hover:text-ink"
          >
            <span aria-hidden="true">&larr;</span> Map
          </Link>
          <div className="flex items-center gap-2 min-w-0">
            <BrandLogo size={26} variant="danfo" className="shrink-0" />
            <h1 className="font-display text-base sm:text-xl tracking-tight truncate">
              Live Teacher Classrooms
            </h1>
          </div>
          <SettingsMenu tone="dark" />
        </div>
      </header>
      {content}
    </main>
  );
}
