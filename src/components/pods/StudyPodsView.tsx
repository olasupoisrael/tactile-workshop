// src/components/pods/StudyPodsView.tsx
// Study Pods workspace (/pods, /pods?code=POD-XXXXXX, /pods?code=POD-XXXXXX&c=<id>):
// - Pod Lobby: Your Saved Study Pods, Create a Study Pod, Join with Pod Code
// - Pod Home: Challenge Feed, 1-tap New Challenge Builder (any member can post),
//   Pod Weekly/All-Time Standings, and 1-tap WhatsApp Pod invite
// - Active Challenge view: delegates to <PodChallengeRunner />
"use client";

import { useStageScope } from "@/lib/stage-scope";
import { useEffect, useId, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { AppShell } from "@/components/nav/AppShell";
import { PodChallengeRunner } from "@/components/pods/PodChallengeRunner";
import { ModalShell } from "@/components/profiles/ModalShell";
import { CLASS_LEVELS, CLASS_LEVEL_META, type ClassLevel, type ClassTrack, type Term } from "@/lib/class-practice/types";
import {
  buildClassTermTopicId,
  parseClassTopicId,
  termName,
} from "@/lib/class-practice/resolve-topic";
import { CURRICULUM_WORLDS, WORLD_META_MAP } from "@/lib/curriculum";
import type { HomeworkCount, HomeworkTimerMinutes } from "@/lib/homework-drill";
import { buildWhatsAppUrl } from "@/lib/progress-share";
import {
  BAND_TO_EXACT_LEVELS,
  CLASS_BANDS,
  CLASS_BAND_META,
  WORLD_IDS,
  formatClassBandOption,
  formatSecondaryFocusLabel,
  useProgress,
  type ClassBand,
  type SecondaryFocus,
  type WorldId,
} from "@/lib/progress-storage";
import { sanitizeNickname, savePupilDraft, usePupilDraft, usePupilPerson } from "@/lib/pupil-storage";
import {
  buildPodChallengeWhatsAppText,
  buildPodInviteWhatsAppText,
  createPodChallenge,
  createStudyPod,
  deleteStudyPod,
  describePodScope,
  encodePodTopicAndFocus,
  fetchPodDetail,
  findClassChapterTerm,
  forgetDeletedPod,
  generatePodCode,
  getClassTermChapters,
  getPodOwnerKey,
  isValidPodCode,
  normalizePodCode,
  removeSavedStudyPod,
  resolvePodChallengeFocus,
  sanitizePodAlias,
  useSavedStudyPods,
  type PodDetailData,
} from "@/lib/study-pods";

const POD_COUNTS: readonly HomeworkCount[] = [5, 10];
const POD_TIMERS: readonly HomeworkTimerMinutes[] = [0, 10, 15];

/** A Pod that no longer exists is cleared from this phone so it can't be opened again. */
function podErrorText(code: string, error: string): string {
  if (error === "Study Pod not found.") {
    forgetDeletedPod(code);
    return "This group was deleted or the code is wrong.";
  }
  return error;
}

function randomSeed(): number {
  return Math.floor(1000 + Math.random() * 899_000);
}

export function StudyPodsView() {
  const router = useRouter();
  const progress = useProgress();
  const pupilDraft = usePupilDraft();
  const pupilPerson = usePupilPerson();
  const savedPods = useSavedStudyPods();

  const podNameInputId = useId();
  const podBandSelectId = useId();
  const creatorAliasInputId = useId();
  const joinCodeInputId = useId();
  const challengeTitleInputId = useId();
  const challengeBandSelectId = useId();
  const challengeWorldSelectId = useId();
  const challengeTopicSelectId = useId();
  const challengeLevelSelectId = useId();
  const challengeChapterSelectId = useId();

  const [routeCode, setRouteCode] = useState("");
  const [routeChallengeId, setRouteChallengeId] = useState("");
  const [pendingDraft, setPendingDraft] = useState<{
    worldId: WorldId;
    band: ClassBand;
    topicId: string;
    title: string;
  } | null>(null);

  // Lobby form states
  const [podName, setPodName] = useState("");
  const [podBandOverride, setPodBandOverride] = useState<ClassBand | null>(null);
  const [creatorAlias, setCreatorAlias] = useState(() => {
    const name = pupilPerson.name?.trim() ?? "";
    if (!name || name === "Learner" || name === "Pupil") return "";
    return name.slice(0, 24);
  });
  const [joinCode, setJoinCode] = useState("");
  const [lobbyError, setLobbyError] = useState("");
  const [lobbyBusy, setLobbyBusy] = useState(false);

  // Pod Home state
  const [podDetailState, setPodDetailState] = useState<PodDetailData | null>(null);
  const [podLoading, setPodLoading] = useState(false);
  const [podError, setPodError] = useState("");
  const [copiedInvite, setCopiedInvite] = useState(false);

  // New Challenge Builder state
  const [builderOpen, setBuilderOpen] = useState(false);
  const [chTitleOverride, setChTitle] = useState<string | null>(null);
  const [chSource, setChSource] = useState<"class" | "world">("class");
  const [chLevelOverride, setChLevelOverride] = useState<ClassLevel | null>(null);
  // Learners pick only from their own school stage (lib/stage-scope).
  const scope = useStageScope();
  const [chClassTrack, setChClassTrack] = useState<ClassTrack>("core");
  const [chTerm, setChTerm] = useState<Term>(1);
  const [chChapter, setChChapter] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<{ code: string; name: string } | null>(null);
  const [deleteBusy, setDeleteBusy] = useState(false);
  const [deleteError, setDeleteError] = useState("");
  const [chBandOverride, setChBandOverride] = useState<ClassBand | null>(null);
  const [chFocusOverride, setChFocusOverride] = useState<SecondaryFocus | null>(null);
  const [chWorld, setChWorld] = useState<WorldId>("football");
  const [chTopic, setChTopic] = useState("");
  const [chCount, setChCount] = useState<HomeworkCount>(5);
  const [chTimer, setChTimer] = useState<HomeworkTimerMinutes>(0);
  const [chBusy, setChBusy] = useState(false);
  const [chError, setChError] = useState("");
  const [justCreatedChallengeId, setJustCreatedChallengeId] = useState("");

  const podBand = podBandOverride ?? progress.classBand;

  // Sync URL ?code=, ?c=, and deep-link ?new=1 challenge drafts cleanly on mount & popstate
  useEffect(() => {
    const syncFromUrl = () => {
      const sp = new URLSearchParams(window.location.search);
      const rawCode = normalizePodCode(sp.get("code") ?? "");
      setRouteCode(isValidPodCode(rawCode) ? rawCode : "");
      setRouteChallengeId((sp.get("c") ?? "").trim());

      if (sp.get("new") === "1") {
        const wRaw = sp.get("w") ?? "motor-park";
        const bRaw = sp.get("b") ?? "sss";
        const w: WorldId = (WORLD_IDS as readonly string[]).includes(wRaw)
          ? (wRaw as WorldId)
          : "motor-park";
        const b: ClassBand = (CLASS_BANDS as readonly string[]).includes(bRaw)
          ? (bRaw as ClassBand)
          : "sss";
        const t = (sp.get("t") ?? "").trim().slice(0, 60);
        const rawTitle = (sp.get("title") ?? "Squad Topic Challenge").trim().slice(0, 60);
        setPendingDraft({ worldId: w, band: b, topicId: t, title: rawTitle });
        setPodBandOverride(b);
        setChWorld(w);
        setChBandOverride(b);
        const parsedTopic = t ? parseClassTopicId(t) : null;
        const fParam = sp.get("f");
        setChSource(parsedTopic ? "class" : "world");
        if (parsedTopic) {
          setChFocusOverride(parsedTopic.track);
          setChLevelOverride(parsedTopic.level);
          setChClassTrack(parsedTopic.track);
          setChTerm(findClassChapterTerm(parsedTopic.level, parsedTopic.track, parsedTopic.chapterTitle) ?? 1);
          setChChapter(t);
        } else if (fParam === "core" || fParam === "further" || fParam === "all") {
          setChFocusOverride(fParam);
        }
        setChTopic(parsedTopic ? "" : t);
        setChTitle(rawTitle);
        setBuilderOpen(true);
      }
    };
    const t = window.setTimeout(syncFromUrl, 0);
    window.addEventListener("popstate", syncFromUrl);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener("popstate", syncFromUrl);
    };
  }, []);

  function navigateToPod(code: string, challengeId = "") {
    const cleanCode = normalizePodCode(code);
    const nextUrl = !cleanCode
      ? "/pods"
      : challengeId
        ? `/pods?code=${encodeURIComponent(cleanCode)}&c=${encodeURIComponent(challengeId)}`
        : `/pods?code=${encodeURIComponent(cleanCode)}`;
    setRouteCode(cleanCode);
    setRouteChallengeId(challengeId);
    if (!cleanCode) {
      setPodDetailState(null);
      setPodError("");
    }
    router.push(nextUrl);
  }

  const podDetail =
    routeCode && podDetailState?.pod.pod_code === routeCode ? podDetailState : null;
  const chBand = chBandOverride ?? podDetail?.pod.class_band ?? progress.classBand;
  const chFocus: SecondaryFocus = chFocusOverride ?? progress.secondaryFocus;

  async function loadPod(code: string) {
    setPodLoading(true);
    setPodError("");
    const res = await fetchPodDetail(code);
    setPodLoading(false);
    if (!res.ok) {
      setPodDetailState(null);
      setPodError(podErrorText(code, res.error));
      return;
    }
    setPodDetailState(res.detail);
    if (!pendingDraft) {
      setChBandOverride(null);
    }
  }

  useEffect(() => {
    if (!routeCode) return;
    let active = true;
    async function fetchActive() {
      const res = await fetchPodDetail(routeCode);
      if (!active) return;
      setPodLoading(false);
      if (!res.ok) {
        setPodDetailState(null);
        setPodError(podErrorText(routeCode, res.error));
        return;
      }
      setPodDetailState(res.detail);
      setPodError("");
      if (!pendingDraft) {
        setChBandOverride(null);
      }
    }
    const t = window.setTimeout(() => {
      setPodLoading(true);
      void fetchActive();
    }, 0);
    return () => {
      active = false;
      window.clearTimeout(t);
    };
  }, [pendingDraft, routeCode]);

  const activeChallenge = useMemo(
    () =>
      routeChallengeId && podDetail
        ? podDetail.challenges.find((c) => c.id === routeChallengeId) ?? null
        : null,
    [routeChallengeId, podDetail],
  );

  const selectedWorldMeta = WORLD_META_MAP[chWorld];
  const rawTopics = chWorld === "exam-hall" ? [] : selectedWorldMeta?.bandTopics[chBand] ?? [];
  const availableTopics =
    chBand === "sss" && chFocus !== "all"
      ? rawTopics.filter((t) => (t.track ?? "core") === chFocus)
      : rawTopics;
  const parsedClassTopic = useMemo(() => (chTopic ? parseClassTopicId(chTopic) : null), [chTopic]);
  const validTopicId =
    parsedClassTopic !== null || availableTopics.some((t) => t.id === chTopic) ? chTopic : "";

  // "From my class" scope: class, Core/Further, term, and one chapter or the whole term.
  const podBandLevels = BAND_TO_EXACT_LEVELS[podDetail?.pod.class_band ?? progress.classBand];
  const chLevel: ClassLevel =
    chLevelOverride ??
    (progress.exactLevel && podBandLevels.includes(progress.exactLevel)
      ? progress.exactLevel
      : podBandLevels[0]!);
  const chLevelIsSss = chLevel.startsWith("ss");
  const chTrackForLevel: ClassTrack = chLevelIsSss ? chClassTrack : "core";
  const termChapters = useMemo(
    () => getClassTermChapters(chLevel, chTrackForLevel, chTerm),
    [chLevel, chTrackForLevel, chTerm],
  );
  const validChapter = termChapters.some((c) => c.topicId === chChapter) ? chChapter : "";
  const classTopicId = validChapter || buildClassTermTopicId(chLevel, chTrackForLevel, chTerm);
  const autoTitle =
    chSource === "class"
      ? (() => {
          const levelShort = CLASS_LEVEL_META[chLevel].short;
          const fm = chTrackForLevel === "further" ? " FM" : "";
          const chapter = termChapters.find((c) => c.topicId === validChapter);
          return (chapter ? `${levelShort}${fm}: ${chapter.title}` : `${levelShort}${fm} ${termName(chTerm)} mix`).slice(0, 60);
        })()
      : "Evening Squad Challenge";
  const chTitle = chTitleOverride ?? autoTitle;

  async function handleCreatePod(e: React.FormEvent) {
    e.preventDefault();
    setLobbyError("");
    setLobbyBusy(true);
    const code = generatePodCode();
    const resolvedAlias = sanitizePodAlias(creatorAlias || pupilPerson.name);
    if (creatorAlias.trim()) {
      savePupilDraft({ ...pupilDraft, nickname: sanitizeNickname(resolvedAlias) });
    }
    const res = await createStudyPod({
      podCode: code,
      podName,
      classBand: podBand,
      creatorAlias: resolvedAlias,
    });
    setLobbyBusy(false);
    if (!res.ok) {
      setLobbyError(res.error);
      return;
    }
    setPodName("");
    setBuilderOpen(true);
    navigateToPod(res.pod.pod_code);
  }

  async function handleDeletePod() {
    if (!deleteTarget) return;
    setDeleteBusy(true);
    setDeleteError("");
    const res = await deleteStudyPod(deleteTarget.code);
    setDeleteBusy(false);
    if (!res.ok) {
      setDeleteError(res.error);
      return;
    }
    setDeleteTarget(null);
    if (routeCode === deleteTarget.code) navigateToPod("");
  }

  const deleteModal = deleteTarget && (
    <ModalShell
      label="Delete Study Group"
      testId="pod-delete-modal"
      onClose={deleteBusy ? undefined : () => setDeleteTarget(null)}
    >
      <h2 className="font-display font-black text-lg text-ink text-center">
        Delete {deleteTarget.name}?
      </h2>
      <p className="text-sm text-ink/80 text-center">
        All its challenges and scores go too, for everyone. This can&apos;t be undone.
      </p>
      {deleteError && (
        <p role="alert" className="text-xs font-bold text-laterite text-center">
          {deleteError}
        </p>
      )}
      <div className="grid grid-cols-2 gap-2 w-full">
        <button
          type="button"
          disabled={deleteBusy}
          onClick={() => setDeleteTarget(null)}
          className="min-h-[44px] rounded-xl border-2 border-line bg-surface-soft px-3 font-display font-extrabold text-sm text-ink cursor-pointer disabled:opacity-50"
        >
          Keep it
        </button>
        <button
          type="button"
          disabled={deleteBusy}
          data-testid="pod-delete-confirm"
          onClick={() => void handleDeletePod()}
          className="min-h-[44px] rounded-xl border-2 border-laterite-lip border-b-4 bg-laterite text-chalk px-3 font-display font-extrabold text-sm cursor-pointer disabled:opacity-50"
        >
          {deleteBusy ? "Deleting..." : "Delete"}
        </button>
      </div>
    </ModalShell>
  );

  function askDelete(code: string, name: string) {
    setDeleteError("");
    setDeleteTarget({ code, name });
  }

  async function handleJoinPod(e: React.FormEvent) {
    e.preventDefault();
    setLobbyError("");
    const clean = normalizePodCode(joinCode);
    if (!isValidPodCode(clean)) {
      setLobbyError("Enter a valid group code like POD-ABC123.");
      return;
    }
    setLobbyBusy(true);
    const res = await fetchPodDetail(clean);
    setLobbyBusy(false);
    if (!res.ok) {
      setLobbyError(res.error);
      return;
    }
    setJoinCode("");
    setPodDetailState(res.detail);
    navigateToPod(clean);
  }

  async function handleCreateChallenge(e: React.FormEvent) {
    e.preventDefault();
    if (!podDetail) return;
    setChError("");
    setChBusy(true);
    const fromClass = chSource === "class";
    const res = await createPodChallenge({
      podCode: podDetail.pod.pod_code,
      title: chTitle,
      worldId: fromClass ? "exam-hall" : chWorld,
      classBand: fromClass ? CLASS_LEVEL_META[chLevel].band : chBand,
      topicId: fromClass
        ? classTopicId
        : encodePodTopicAndFocus(chBand, validTopicId, chFocus) || undefined,
      questionCount: chCount,
      seed: randomSeed(),
      timerMinutes: chTimer,
      creatorAlias: sanitizePodAlias(creatorAlias || pupilPerson.name),
    });
    setChBusy(false);
    if (!res.ok) {
      setChError(res.error);
      return;
    }
    setJustCreatedChallengeId(res.challenge.id);
    setChTitle(null);
    setPendingDraft(null);
    setBuilderOpen(false);
    await loadPod(podDetail.pod.pod_code);
  }

  // Delegate to Challenge Runner when ?c=<challengeId> matches
  if (routeCode && podDetail && activeChallenge) {
    return (
      <AppShell active="pods">
        <PodChallengeRunner
          key={activeChallenge.id}
          podName={podDetail.pod.pod_name}
          podCode={podDetail.pod.pod_code}
          challenge={activeChallenge}
          onBackToPod={() => {
            navigateToPod(podDetail.pod.pod_code);
            void loadPod(podDetail.pod.pod_code);
          }}
          onRematchTopic={(topicId) => {
            const challengeBand = activeChallenge.class_band;
            const parsed = parseClassTopicId(topicId);
            if (parsed) {
              setChSource("class");
              setChLevelOverride(parsed.level);
              setChClassTrack(parsed.track);
              setChTerm(findClassChapterTerm(parsed.level, parsed.track, parsed.chapterTitle) ?? 1);
              setChChapter(topicId);
              setChWorld(activeChallenge.world_id);
              setChBandOverride(challengeBand);
              if (challengeBand === "sss") setChFocusOverride(parsed.track);
              setChTopic("");
              setChTitle(`Rematch: ${parsed.chapterTitle}`.slice(0, 60));
            } else {
              const ownerWorld = CURRICULUM_WORLDS.find((w) =>
                w.bandTopics[challengeBand].some((t) => t.id === topicId),
              );
              const meta = ownerWorld?.bandTopics[challengeBand].find((t) => t.id === topicId);
              if (ownerWorld) {
                setChSource("world");
                setChWorld(ownerWorld.id);
                setChTopic(topicId);
                if (meta) setChTitle(`Rematch: ${meta.label.en}`.slice(0, 60));
              }
              setChBandOverride(challengeBand);
              if (challengeBand === "sss") {
                setChFocusOverride(meta?.track ?? "core");
              }
            }
            setBuilderOpen(true);
            navigateToPod(podDetail.pod.pod_code);
          }}
        />
      </AppShell>
    );
  }

  // ---------------- POD HOME VIEW (/pods?code=POD-XXXXXX) ----------------
  if (routeCode) {
    const shareUrl =
      typeof window !== "undefined"
        ? `${window.location.origin}/pods?code=${encodeURIComponent(routeCode)}`
        : `/pods?code=${encodeURIComponent(routeCode)}`;

    const inviteWaUrl = podDetail
      ? buildWhatsAppUrl(
          buildPodInviteWhatsAppText({
            podName: podDetail.pod.pod_name,
            podCode: podDetail.pod.pod_code,
            classBand: podDetail.pod.class_band,
            shareUrl,
          }),
        )
      : "#";

    const justCreated = justCreatedChallengeId
      ? podDetail?.challenges.find((c) => c.id === justCreatedChallengeId)
      : undefined;

    return (
      <AppShell active="pods">
        <div className="mx-auto max-w-3xl w-full px-3 sm:px-6 py-4 sm:py-6 flex flex-col gap-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              data-testid="pods-back-lobby"
              onClick={() => navigateToPod("")}
              className="min-h-[44px] rounded-xl border-2 border-line bg-surface px-3.5 py-1.5 font-display font-extrabold text-xs text-ink cursor-pointer hover:bg-danfo/20"
            >
              ← All Study Groups
            </button>
            <button
              type="button"
              onClick={() => void loadPod(routeCode)}
              disabled={podLoading}
              className="min-h-[44px] rounded-xl border-2 border-line bg-surface-soft px-3.5 py-1.5 font-display font-extrabold text-xs text-ink cursor-pointer hover:bg-danfo/20"
            >
              {podLoading ? "Refreshing..." : "Refresh Group"}
            </button>
          </div>

          {podError && (
            <div className="rounded-2xl border-2 border-laterite-lip bg-laterite/10 p-4 text-sm font-bold text-laterite">
              {podError}
            </div>
          )}

          {podDetail && (
            <>
              {/* Pod Header */}
              <section
                data-testid="pod-home-header"
                className="rounded-2xl border-2 border-line border-b-4 border-b-line-strong bg-surface p-4 sm:p-6 flex flex-col gap-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        data-testid="pod-code-badge"
                        className="rounded-lg bg-adire text-chalk px-2.5 py-0.5 font-mono text-xs font-extrabold"
                      >
                        {podDetail.pod.pod_code}
                      </span>
                      <span className="rounded-full bg-danfo/30 border border-danfo-lip px-2.5 py-0.5 text-xs font-extrabold text-ink">
                        {CLASS_BAND_META[podDetail.pod.class_band].short}
                      </span>
                    </div>
                    <h1 className="font-display font-black text-2xl text-ink mt-1.5">
                      {podDetail.pod.pod_name}
                    </h1>
                    <p className="text-xs text-ink/70">
                      Started by {podDetail.pod.created_by_alias} · Solve together and discuss paper working in WhatsApp
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      data-testid="pod-toggle-builder-btn"
                      onClick={() => setBuilderOpen((o) => !o)}
                      className="min-h-[44px] rounded-xl border-2 border-adire-lip border-b-4 bg-adire text-chalk px-4 py-2 font-display font-extrabold text-xs cursor-pointer hover:bg-ink"
                    >
                      {builderOpen ? "Close Builder" : "+ New Challenge"}
                    </button>
                    <a
                      href={inviteWaUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      data-testid="pod-share-invite-wa"
                      className="min-h-[44px] rounded-xl border-2 border-leaf-lip border-b-4 bg-leaf text-chalk px-4 py-2 font-display font-extrabold text-xs inline-flex items-center justify-center hover:bg-ink"
                    >
                      Invite Friends on WhatsApp
                    </a>
                    <button
                      type="button"
                      onClick={async () => {
                        try {
                          await navigator.clipboard.writeText(shareUrl);
                          setCopiedInvite(true);
                          window.setTimeout(() => setCopiedInvite(false), 2000);
                        } catch {}
                      }}
                      className="min-h-[44px] rounded-xl border-2 border-line bg-surface-soft px-3.5 py-2 font-display font-extrabold text-xs text-ink cursor-pointer hover:bg-danfo/20"
                    >
                      {copiedInvite ? "Link Copied!" : "Copy Link"}
                    </button>
                  </div>
                </div>
              </section>

              {/* Just created highlight banner */}
              {justCreated && (
                <section
                  data-testid="pod-just-created-banner"
                  className="rounded-2xl border-2 border-leaf-lip bg-leaf/10 p-4 flex flex-wrap items-center justify-between gap-3"
                >
                  <div>
                    <p className="font-display font-extrabold text-sm text-ink">
                      Challenge ready: {justCreated.title}
                    </p>
                    <p className="text-xs text-ink/75">
                      Post it in your WhatsApp group and start solving yours right now.
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <a
                      href={buildWhatsAppUrl(
                        buildPodChallengeWhatsAppText({
                          podName: podDetail.pod.pod_name,
                          challenge: justCreated,
                          shareUrl:
                            typeof window !== "undefined"
                              ? `${window.location.origin}/pods?code=${encodeURIComponent(podDetail.pod.pod_code)}&c=${encodeURIComponent(justCreated.id)}`
                              : `/pods?code=${encodeURIComponent(podDetail.pod.pod_code)}&c=${encodeURIComponent(justCreated.id)}`,
                        }),
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="min-h-[44px] rounded-xl border-2 border-leaf-lip bg-leaf text-chalk px-3.5 py-2 font-display font-extrabold text-xs inline-flex items-center"
                    >
                      Send to WhatsApp →
                    </a>
                    <button
                      type="button"
                      onClick={() => navigateToPod(podDetail.pod.pod_code, justCreated.id)}
                      className="min-h-[44px] rounded-xl border-2 border-adire-lip bg-adire text-chalk px-3.5 py-2 font-display font-extrabold text-xs cursor-pointer"
                    >
                      Solve Now →
                    </button>
                  </div>
                </section>
              )}

              {/* Collapsible New Challenge Builder */}
              {builderOpen && (
                <form
                  onSubmit={handleCreateChallenge}
                  data-testid="pod-new-challenge-form"
                  className="rounded-2xl border-2 border-adire-lip border-b-4 bg-surface p-4 sm:p-5 flex flex-col gap-4"
                >
                  <h2 className="font-display font-black text-lg text-ink">
                    Set a Challenge for {podDetail.pod.pod_name}
                  </h2>

                  <div
                    className="grid grid-cols-2 gap-1.5 rounded-2xl border-2 border-line bg-surface-soft p-1"
                    role="group"
                    aria-label="Where questions come from"
                  >
                    {(
                      [
                        ["class", "My class & term"],
                        ["world", "Story worlds"],
                      ] as const
                    ).map(([value, label]) => (
                      <button
                        key={value}
                        type="button"
                        aria-pressed={chSource === value}
                        data-testid={`pod-source-${value}`}
                        onClick={() => {
                          setChSource(value);
                          setChTitle(null);
                        }}
                        className={`min-h-[44px] rounded-xl px-2 font-display font-extrabold text-xs cursor-pointer ${
                          chSource === value ? "bg-adire text-chalk" : "text-ink/75 hover:text-ink"
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>

                  {chSource === "class" ? (
                    <div className="flex flex-col gap-3" data-testid="pod-class-scope">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div className="flex flex-col gap-1">
                          <label htmlFor={challengeLevelSelectId} className="text-xs font-extrabold">
                            Class
                          </label>
                          <select
                            id={challengeLevelSelectId}
                            name="pod-challenge-level"
                            data-testid="pod-class-level-select"
                            value={chLevel}
                            onChange={(e) => {
                              setChLevelOverride(e.target.value as ClassLevel);
                              setChChapter("");
                              setChTitle(null);
                            }}
                            className="min-h-[44px] rounded-xl border-2 border-line-strong bg-surface-soft px-3 py-2 font-bold text-sm"
                          >
                            {CLASS_LEVELS.filter((lvl) => lvl === chLevel || scope.inScope(lvl)).map((lvl) => (
                              <option key={lvl} value={lvl}>
                                {CLASS_LEVEL_META[lvl].label}
                              </option>
                            ))}
                          </select>
                        </div>

                        {chLevelIsSss && (
                          <div className="flex flex-col gap-1">
                            <span className="text-xs font-extrabold">Subject</span>
                            <div className="grid grid-cols-2 gap-1.5" role="group" aria-label="Subject">
                              {(["core", "further"] as const).map((tr) => (
                                <button
                                  key={tr}
                                  type="button"
                                  aria-pressed={chTrackForLevel === tr}
                                  data-testid={`pod-class-track-${tr}`}
                                  onClick={() => {
                                    setChClassTrack(tr);
                                    setChChapter("");
                                    setChTitle(null);
                                  }}
                                  className={`min-h-[44px] rounded-xl border-2 px-2 font-display font-extrabold text-xs cursor-pointer ${
                                    chTrackForLevel === tr
                                      ? "border-danfo-lip bg-danfo text-ink"
                                      : "border-line bg-surface-soft text-ink/75 hover:text-ink"
                                  }`}
                                >
                                  {tr === "core" ? "Maths" : "Further Maths"}
                                </button>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>

                      <div className="flex flex-col gap-1">
                        <span className="text-xs font-extrabold">Term</span>
                        <div className="grid grid-cols-3 gap-1.5" role="group" aria-label="Term">
                          {([1, 2, 3] as const).map((tm) => (
                            <button
                              key={tm}
                              type="button"
                              aria-pressed={chTerm === tm}
                              data-testid={`pod-class-term-${tm}`}
                              onClick={() => {
                                setChTerm(tm);
                                setChChapter("");
                                setChTitle(null);
                              }}
                              className={`min-h-[44px] rounded-xl border-2 px-1 font-display font-extrabold text-xs cursor-pointer ${
                                chTerm === tm
                                  ? "border-adire-lip bg-adire text-chalk"
                                  : "border-line bg-surface-soft text-ink"
                              }`}
                            >
                              {["First", "Second", "Third"][tm - 1]}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="flex flex-col gap-1">
                        <label htmlFor={challengeChapterSelectId} className="text-xs font-extrabold">
                          Topic
                        </label>
                        <select
                          id={challengeChapterSelectId}
                          name="pod-challenge-chapter"
                          data-testid="pod-class-chapter-select"
                          value={validChapter}
                          onChange={(e) => {
                            setChChapter(e.target.value);
                            setChTitle(null);
                          }}
                          className="min-h-[44px] w-full min-w-0 rounded-xl border-2 border-line-strong bg-surface-soft px-3 py-2 font-bold text-sm"
                        >
                          <option value="">
                            All {termName(chTerm).toLowerCase()} topics ({termChapters.length})
                          </option>
                          {termChapters.map((c) => (
                            <option key={c.topicId} value={c.topicId}>
                              {c.title}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  ) : (
                    <>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="flex flex-col gap-1">
                      <label htmlFor={challengeBandSelectId} className="text-xs font-extrabold">
                        Class Level
                      </label>
                      <select
                        id={challengeBandSelectId}
                        name="pod-challenge-band"
                        value={chBand}
                        onChange={(e) => {
                          setChBandOverride(e.target.value as ClassBand);
                          setChTopic("");
                        }}
                        className="min-h-[44px] rounded-xl border-2 border-line-strong bg-surface-soft px-3 py-2 font-bold text-sm"
                      >
                        {CLASS_BANDS.filter((b) => b === chBand || scope.bandInScope(b)).map((b) => (
                          <option key={b} value={b}>
                            {formatClassBandOption(b)}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="flex flex-col gap-1">
                      <label htmlFor={challengeWorldSelectId} className="text-xs font-extrabold">
                        World / Theme
                      </label>
                      <select
                        id={challengeWorldSelectId}
                        name="pod-challenge-world"
                        value={chWorld}
                        onChange={(e) => {
                          setChWorld(e.target.value as WorldId);
                          setChTopic("");
                        }}
                        className="min-h-[44px] rounded-xl border-2 border-line-strong bg-surface-soft px-3 py-2 font-bold text-sm"
                      >
                        {WORLD_IDS.map((wId) => (
                          <option key={wId} value={wId}>
                            {WORLD_META_MAP[wId].title.en}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="flex flex-col gap-1">
                      <label htmlFor={challengeTopicSelectId} className="text-xs font-extrabold">
                        Focus Topic (Optional)
                      </label>
                      <select
                        id={challengeTopicSelectId}
                        name="pod-challenge-topic"
                        value={validTopicId}
                        onChange={(e) => setChTopic(e.target.value)}
                        className="min-h-[44px] rounded-xl border-2 border-line-strong bg-surface-soft px-3 py-2 font-bold text-sm"
                      >
                        {parsedClassTopic && (
                          <option value={chTopic}>
                            Chapter: {parsedClassTopic.chapterTitle} ({parsedClassTopic.levelShort}
                            {parsedClassTopic.track === "further" ? " FM" : ""})
                          </option>
                        )}
                        <option value="">
                          {chBand === "sss"
                            ? `Mixed ${formatSecondaryFocusLabel(chFocus)} topics in this world`
                            : "Mixed topics across this world"}
                        </option>
                        {availableTopics.map((t) => (
                          <option key={t.id} value={t.id}>
                            {t.label.en}
                          </option>
                        ))}
                      </select>
                    </div>
                      </div>

                  {chBand === "sss" && (
                    <div
                      className="flex flex-wrap items-center gap-1.5"
                      role="group"
                      aria-label="SSS Maths track"
                      data-testid="pod-focus-group"
                    >
                      <span className="text-xs font-extrabold text-ink/75 pr-1">SSS Maths Track:</span>
                      {(["core", "further", "all"] as const).map((f) => (
                        <button
                          key={f}
                          type="button"
                          aria-pressed={chFocus === f}
                          data-testid={`pod-focus-${f}`}
                          onClick={() => {
                            setChFocusOverride(f);
                            if (chTopic && f !== "all") {
                              const stillValid =
                                (parsedClassTopic && parsedClassTopic.track === f) ||
                                rawTopics.some((t) => t.id === chTopic && (t.track ?? "core") === f);
                              if (!stillValid) setChTopic("");
                            }
                          }}
                          className={`min-h-[40px] rounded-xl border-2 px-3 py-1 font-display font-extrabold text-xs cursor-pointer ${
                            chFocus === f
                              ? "border-danfo-lip bg-danfo text-ink"
                              : "border-line bg-surface-soft text-ink/75 hover:text-ink"
                          }`}
                        >
                          {formatSecondaryFocusLabel(f)}
                        </button>
                      ))}
                    </div>
                  )}

                    </>
                  )}

                    <div className="flex flex-col gap-1">
                      <label htmlFor={challengeTitleInputId} className="text-xs font-extrabold">
                        Challenge name
                      </label>
                      <input
                        id={challengeTitleInputId}
                        name="pod-challenge-title"
                        data-testid="pod-challenge-title-input"
                        type="text"
                        maxLength={60}
                        value={chTitle}
                        onChange={(e) => setChTitle(e.target.value)}
                        className="min-h-[44px] rounded-xl border-2 border-line-strong bg-surface-soft px-3 py-2 font-bold text-sm"
                      />
                    </div>

                  <div className="flex flex-wrap items-center gap-4">
                    <div className="flex items-center gap-1.5" role="group" aria-label="Question count">
                      <span className="text-xs font-extrabold text-ink/75">Questions:</span>
                      {POD_COUNTS.map((c) => (
                        <button
                          key={c}
                          type="button"
                          aria-pressed={chCount === c}
                          onClick={() => setChCount(c)}
                          className={`min-h-[44px] rounded-xl border-2 px-3 font-display font-extrabold text-xs cursor-pointer ${
                            chCount === c
                              ? "border-adire-lip bg-adire text-chalk"
                              : "border-line bg-surface-soft text-ink"
                          }`}
                        >
                          {c} Qs
                        </button>
                      ))}
                    </div>

                    <div className="flex items-center gap-1.5" role="group" aria-label="Timer">
                      <span className="text-xs font-extrabold text-ink/75">Timer:</span>
                      {POD_TIMERS.map((m) => (
                        <button
                          key={m}
                          type="button"
                          aria-pressed={chTimer === m}
                          onClick={() => setChTimer(m)}
                          className={`min-h-[44px] whitespace-nowrap rounded-xl border-2 px-3 font-display font-extrabold text-xs cursor-pointer ${
                            chTimer === m
                              ? "border-danfo-lip bg-danfo text-ink"
                              : "border-line bg-surface-soft text-ink"
                          }`}
                        >
                          {m === 0 ? "Untimed" : `${m} min`}
                        </button>
                      ))}
                    </div>
                  </div>

                  {chError && <p className="text-xs font-bold text-laterite">{chError}</p>}

                  <button
                    type="submit"
                    disabled={chBusy}
                    data-testid="pod-create-challenge-submit"
                    className="min-h-[48px] self-start rounded-2xl border-2 border-leaf-lip border-b-4 bg-leaf text-chalk px-6 py-2.5 font-display font-extrabold text-sm cursor-pointer hover:bg-ink disabled:opacity-50"
                  >
                    {chBusy ? "Posting Challenge..." : "Post Challenge to Group →"}
                  </button>
                </form>
              )}

              {/* Challenges Feed */}
              <section
                aria-label="Group challenges"
                data-testid="pod-challenges-feed"
                className="flex flex-col gap-3"
              >
                <h2 className="font-display font-black text-lg text-ink">
                  Challenges ({podDetail.challenges.length})
                </h2>

                {podDetail.challenges.length === 0 ? (
                  <div className="rounded-2xl border-2 border-dashed border-line-strong bg-surface p-6 text-center flex flex-col items-center gap-2">
                    <p className="font-display font-extrabold text-base text-ink">
                      No challenges posted yet
                    </p>
                    <p className="text-xs text-ink/70 max-w-sm">
                      Post the first 5-question challenge and share the link in your WhatsApp group.
                    </p>
                    <button
                      type="button"
                      onClick={() => setBuilderOpen(true)}
                      className="min-h-[44px] rounded-xl border-2 border-adire-lip bg-adire text-chalk px-4 py-2 font-display font-extrabold text-xs cursor-pointer"
                    >
                      + Create First Challenge
                    </button>
                  </div>
                ) : (
                  podDetail.challenges.map((ch) => {
                    const count = ch.submission_count ?? 0;
                    const aliases = ch.submitted_aliases ?? [];
                    const chFocusTag = resolvePodChallengeFocus(ch);
                    const scopeLine = describePodScope(ch);
                    const chShareUrl =
                      typeof window !== "undefined"
                        ? `${window.location.origin}/pods?code=${encodeURIComponent(ch.pod_code)}&c=${encodeURIComponent(ch.id)}`
                        : `/pods?code=${encodeURIComponent(ch.pod_code)}&c=${encodeURIComponent(ch.id)}`;
                    const waChUrl = buildWhatsAppUrl(
                      buildPodChallengeWhatsAppText({
                        podName: podDetail.pod.pod_name,
                        challenge: ch,
                        shareUrl: chShareUrl,
                      }),
                    );
                    return (
                      <article
                        key={ch.id}
                        data-testid={`pod-challenge-item-${ch.id}`}
                        className="rounded-2xl border-2 border-line border-b-4 border-b-line-strong bg-surface p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      >
                        <div className="min-w-0 flex flex-col gap-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="font-display font-extrabold text-base text-ink">
                              {ch.title}
                            </h3>
                            {chFocusTag && (
                              <span
                                data-testid={`pod-challenge-track-${ch.id}`}
                                className={`rounded-full border px-2 py-0.5 text-[11px] font-extrabold ${
                                  chFocusTag === "further"
                                    ? "border-adire-lip bg-adire/10 text-adire"
                                    : chFocusTag === "core"
                                      ? "border-leaf-lip bg-leaf/10 text-leaf"
                                      : "border-danfo-lip bg-danfo/30 text-ink"
                                }`}
                              >
                                {formatSecondaryFocusLabel(chFocusTag)}
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-ink/70">
                            {scopeLine} · {ch.question_count} Qs
                            {ch.timer_minutes > 0 ? ` · ${ch.timer_minutes} min` : ""} · Set by{" "}
                            {ch.created_by_alias}
                          </p>
                          <p className="text-xs font-bold text-adire">
                            {count > 0
                              ? `${count} finished (${aliases.slice(0, 4).join(", ")}${aliases.length > 4 ? "…" : ""})`
                              : "Nobody finished yet — be first!"}
                          </p>
                        </div>

                        <div className="flex flex-wrap gap-2 shrink-0">
                          <a
                            href={waChUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="min-h-[44px] rounded-xl border-2 border-line bg-surface-soft px-3 py-2 font-display font-extrabold text-xs text-ink inline-flex items-center hover:bg-danfo/20"
                          >
                            Share
                          </a>
                          <button
                            type="button"
                            data-testid={`pod-open-challenge-${ch.id}`}
                            onClick={() => navigateToPod(ch.pod_code, ch.id)}
                            className="min-h-[44px] rounded-xl border-2 border-leaf-lip border-b-4 bg-leaf text-chalk px-4 py-2 font-display font-extrabold text-xs cursor-pointer hover:bg-ink"
                          >
                            Open Challenge →
                          </button>
                        </div>
                      </article>
                    );
                  })
                )}
              </section>

              {/* Pod Standings */}
              {podDetail.standings.length > 0 && (
                <section
                  data-testid="pod-standings-card"
                  className="rounded-2xl border-2 border-line border-b-4 border-b-line-strong bg-surface p-4 flex flex-col gap-3"
                >
                  <h2 className="font-display font-extrabold text-base text-ink">
                    Overall Group Standings
                  </h2>
                  <ul className="flex flex-col gap-1.5">
                    {podDetail.standings.map((st, idx) => (
                      <li
                        key={st.member_alias}
                        className="rounded-xl border border-line bg-surface-soft px-3 py-2 flex items-center justify-between gap-2 text-sm"
                      >
                        <span className="font-display font-extrabold text-ink">
                          {idx + 1}. {st.member_alias}
                        </span>
                        <span className="font-mono text-xs font-bold text-ink/80">
                          {st.total_score}/{st.total_questions} ({st.accuracy_pct}%) ·{" "}
                          {st.challenges_played} round{st.challenges_played === 1 ? "" : "s"}
                        </span>
                      </li>
                    ))}
                  </ul>
                </section>
              )}

              {getPodOwnerKey(podDetail.pod.pod_code) && (
                <button
                  type="button"
                  data-testid="pod-delete-btn"
                  onClick={() => askDelete(podDetail.pod.pod_code, podDetail.pod.pod_name)}
                  className="min-h-[44px] self-start rounded-xl border-2 border-laterite-lip bg-surface px-4 py-2 font-display font-extrabold text-xs text-laterite cursor-pointer hover:bg-laterite/10"
                >
                  Delete this group
                </button>
              )}
            </>
          )}
        </div>
        {deleteModal}
      </AppShell>
    );
  }

  // ---------------- POD LOBBY VIEW (/pods) ----------------
  return (
    <AppShell active="pods">
      <div className="mx-auto max-w-3xl w-full px-3 sm:px-6 py-4 sm:py-6 flex flex-col gap-5">
        <header className="flex flex-col gap-1">
          <h1 className="font-display font-black text-2xl sm:text-3xl text-ink">
            Study Groups
          </h1>
          <p className="text-sm text-ink/75">
            Make a group with friends, set challenges and share workings on WhatsApp.
          </p>
        </header>

        {/* Deep-link topic draft banner when launched from Practice / Scorecard */}
        {pendingDraft && (
          <section
            data-testid="pods-draft-banner"
            className="rounded-2xl border-2 border-leaf-lip bg-leaf/10 p-4 flex flex-col gap-3"
          >
            <div>
              <span className="font-display font-extrabold text-xs text-leaf">
                Challenge Draft Ready
              </span>
              <h2 className="font-display font-black text-base sm:text-lg text-ink">
                {pendingDraft.title}
              </h2>
              <p className="text-xs text-ink/75">
                Pick one of your saved Study Groups below or create a new group on the left to post this challenge immediately.
              </p>
            </div>
            {savedPods.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {savedPods.map((pod) => (
                  <button
                    key={pod.podCode}
                    type="button"
                    onClick={() => navigateToPod(pod.podCode)}
                    className="min-h-[40px] rounded-xl border-2 border-leaf-lip bg-leaf text-chalk px-3.5 py-1.5 font-display font-extrabold text-xs cursor-pointer hover:bg-ink"
                  >
                    Post in {pod.podName} &rarr;
                  </button>
                ))}
              </div>
            )}
          </section>
        )}

        {/* Your Saved Pods */}
        {savedPods.length > 0 && (
          <section
            data-testid="pods-saved-list"
            className="rounded-2xl border-2 border-line border-b-4 border-b-line-strong bg-surface p-4 flex flex-col gap-3"
          >
            <h2 className="font-display font-extrabold text-base text-ink">
              Your Study Groups
            </h2>
            <ul className="flex flex-col gap-2">
              {savedPods.map((pod) => (
                <li
                  key={pod.podCode}
                  className="rounded-xl border-2 border-line bg-surface-soft px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <span className="font-display font-extrabold text-sm text-ink block">
                      {pod.podName}
                    </span>
                    <span className="font-mono text-xs text-ink/70">
                      {pod.podCode} · {CLASS_BAND_META[pod.classBand]?.short ?? pod.classBand}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    {getPodOwnerKey(pod.podCode) ? (
                      <button
                        type="button"
                        data-testid={`pod-saved-delete-${pod.podCode}`}
                        onClick={() => askDelete(pod.podCode, pod.podName)}
                        className="min-h-[44px] rounded-xl border border-laterite-lip bg-surface px-3 py-1 font-bold text-xs text-laterite cursor-pointer hover:bg-laterite/10"
                      >
                        Delete
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => removeSavedStudyPod(pod.podCode)}
                        className="min-h-[44px] rounded-xl border border-line bg-surface px-3 py-1 font-bold text-xs text-ink/70 cursor-pointer hover:text-laterite"
                      >
                        Remove
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => navigateToPod(pod.podCode)}
                      className="min-h-[44px] rounded-xl border-2 border-adire-lip bg-adire text-chalk px-4 py-1.5 font-display font-extrabold text-xs cursor-pointer hover:bg-ink"
                    >
                      Open Group →
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        )}

        {lobbyError && (
          <div
            role="alert"
            className="rounded-xl border-2 border-laterite-lip bg-laterite/10 px-4 py-2.5 text-xs font-bold text-laterite"
          >
            {lobbyError}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Create a Study Pod */}
          <form
            onSubmit={handleCreatePod}
            data-testid="create-pod-form"
            className="rounded-2xl border-2 border-line border-b-4 border-b-line-strong bg-surface p-4 sm:p-5 flex flex-col gap-3.5"
          >
            <h2 className="font-display font-black text-lg text-ink">
              Create a New Study Group
            </h2>

            <div className="flex flex-col gap-1">
              <label htmlFor={podNameInputId} className="text-xs font-extrabold">
                Group Name
              </label>
              <input
                id={podNameInputId}
                name="pod-name"
                data-testid="create-pod-name-input"
                type="text"
                maxLength={40}
                placeholder="e.g. SS3A Maths Squad"
                value={podName}
                onChange={(e) => setPodName(e.target.value)}
                className="min-h-[44px] rounded-xl border-2 border-line-strong bg-surface-soft px-3 py-2 font-bold text-sm"
              />
            </div>

            <div className="flex flex-col gap-1">
              <label htmlFor={podBandSelectId} className="text-xs font-extrabold">
                Class Level
              </label>
              <select
                id={podBandSelectId}
                name="pod-class-band"
                data-testid="create-pod-band-select"
                value={podBand}
                onChange={(e) => setPodBandOverride(e.target.value as ClassBand)}
                className="min-h-[44px] rounded-xl border-2 border-line-strong bg-surface-soft px-3 py-2 font-bold text-sm"
              >
                {CLASS_BANDS.filter((b) => b === podBand || scope.bandInScope(b)).map((b) => (
                  <option key={b} value={b}>
                    {formatClassBandOption(b)}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-1">
              <label htmlFor={creatorAliasInputId} className="text-xs font-extrabold">
                Your First Name / Nickname
              </label>
              <input
                id={creatorAliasInputId}
                name="pod-creator-alias"
                data-testid="create-pod-alias-input"
                type="text"
                maxLength={24}
                placeholder="e.g. Tunde"
                value={creatorAlias}
                onChange={(e) => setCreatorAlias(e.target.value)}
                className="min-h-[44px] rounded-xl border-2 border-line-strong bg-surface-soft px-3 py-2 font-bold text-sm"
              />
            </div>

            <button
              type="submit"
              disabled={lobbyBusy}
              data-testid="create-pod-submit-btn"
              className="min-h-[48px] mt-auto rounded-2xl border-2 border-leaf-lip border-b-4 bg-leaf text-chalk px-5 py-2.5 font-display font-extrabold text-sm cursor-pointer hover:bg-ink disabled:opacity-50"
            >
              {lobbyBusy ? "Creating..." : "Create Group & Get Link →"}
            </button>
          </form>

          {/* Join with a Pod Code */}
          <form
            onSubmit={handleJoinPod}
            data-testid="join-pod-form"
            className="rounded-2xl border-2 border-line border-b-4 border-b-line-strong bg-surface p-4 sm:p-5 flex flex-col gap-3.5"
          >
            <h2 className="font-display font-black text-lg text-ink">
              Join a Friend&apos;s Group
            </h2>
            <p className="text-xs text-ink/75">
              Already got a group code on WhatsApp? Enter it below or tap your friend&apos;s invite link directly.
            </p>

            <div className="flex flex-col gap-1">
              <label htmlFor={joinCodeInputId} className="text-xs font-extrabold">
                Group Code
              </label>
              <input
                id={joinCodeInputId}
                name="pod-join-code"
                data-testid="join-pod-code-input"
                type="text"
                maxLength={12}
                placeholder="POD-XXXXXX"
                value={joinCode}
                onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                className="min-h-[44px] rounded-xl border-2 border-line-strong bg-surface-soft px-3 py-2 font-mono font-bold text-sm uppercase"
              />
            </div>

            <button
              type="submit"
              disabled={lobbyBusy}
              data-testid="join-pod-submit-btn"
              className="min-h-[48px] mt-auto rounded-2xl border-2 border-adire-lip border-b-4 bg-adire text-chalk px-5 py-2.5 font-display font-extrabold text-sm cursor-pointer hover:bg-ink disabled:opacity-50"
            >
              {lobbyBusy ? "Opening..." : "Open Group →"}
            </button>
          </form>
        </div>
      </div>
      {deleteModal}
    </AppShell>
  );
}
