"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { FactoryPixelLogo } from "@/components/landing/FactoryPixelLogo";

// 10-tick full pipeline story (~1.4s/tick)
// 0: 01 BA /spec — parsing request
// 1: 01 BA /spec — clickable prototype + 11 vertical slices published to Epic #10
// 2: 02 WAVE 0 — #11 foundation building contracts, slots & test harness
// 3: 03 WORKTREES — 4 worktrees spawned, writing failing tests (TEST)
// 4: 03 WORKTREES — implementing features in parallel (CODE)
// 5: 03 WORKTREES — #13 hits red C5 test & self-heals, others enter REV
// 6: 03 WORKTREES — green worktrees merging into staging (MERGE)
// 7: 04 INBOX — Decision Inbox surfaces #14 sort rule ambiguity -> choice injected
// 8: 05 STAGING — Playwright QC verifying staging across 1440 / 768 / 390
// 9: 05 STAGING — Epic #10 complete (11/11 merged · 42 agents · $20.01)
const TOTAL_TICKS = 10;
const TICK_MS = 1450;

type MicroPhase = "TEST" | "CODE" | "REV" | "MERGE";
const MICRO_PHASES: ReadonlyArray<MicroPhase> = ["TEST", "CODE", "REV", "MERGE"];

interface WorktreeTrack {
  id: string;
  wave: string;
  title: string;
  owns: string;
  testTick: number;
  codeTick: number;
  failCodeTick?: number;
  revTick: number;
  mergeTick: number;
}

const TRACKS: ReadonlyArray<WorktreeTrack> = [
  {
    id: "t1",
    wave: "W1",
    title: "#12 add-task",
    owns: "features/add-task/**",
    testTick: 3,
    codeTick: 4,
    revTick: 5,
    mergeTick: 6,
  },
  {
    id: "t2",
    wave: "W1",
    title: "#13 toggle-done",
    owns: "features/toggle-done/**",
    testTick: 3,
    codeTick: 4,
    failCodeTick: 5,
    revTick: 6,
    mergeTick: 7,
  },
  {
    id: "t3",
    wave: "W1",
    title: "#14 filter-search",
    owns: "features/filter/**",
    testTick: 3,
    codeTick: 4,
    revTick: 5,
    mergeTick: 7,
  },
  {
    id: "t4",
    wave: "W2",
    title: "#15 drag-reorder",
    owns: "features/reorder/**",
    testTick: 4,
    codeTick: 5,
    revTick: 6,
    mergeTick: 8,
  },
];

const TICK_LOGS: ReadonlyArray<{
  agent: string;
  text: string;
  status: "run" | "warn" | "ok";
  cameraTarget: number; // 0..1 normalized scroll position across the rail
}> = [
  {
    agent: "ba-agent",
    text: "/spec parsing prompt · drafting spec & clickable prototype",
    status: "run",
    cameraTarget: 0,
  },
  {
    agent: "ba-agent",
    text: "Published Epic #10 to GitHub · 11 vertical slices across 3 waves",
    status: "ok",
    cameraTarget: 0.08,
  },
  {
    agent: "agent-01",
    text: "Wave 0 #11 foundation · contracts, slots & test harness · Vitest 4/4 PASS",
    status: "ok",
    cameraTarget: 0.24,
  },
  {
    agent: "orchestrator",
    text: "4 worktrees spawned · writing failing tests per acceptance criterion",
    status: "run",
    cameraTarget: 0.48,
  },
  {
    agent: "agent-01..04",
    text: "Parallel Claude Code agents implementing slices in isolated worktrees",
    status: "run",
    cameraTarget: 0.52,
  },
  {
    agent: "agent-02",
    text: "#13 toggle-done caught red test on C5 · patching in worktree",
    status: "warn",
    cameraTarget: 0.56,
  },
  {
    agent: "orchestrator",
    text: "Green worktrees merging into staging · zero file-ownership conflicts",
    status: "ok",
    cameraTarget: 0.66,
  },
  {
    agent: "inbox",
    text: "#14 sort rule resolved in Decision Inbox · choice injected & retried",
    status: "ok",
    cameraTarget: 0.86,
  },
  {
    agent: "qc-agent",
    text: "Playwright QC verifying staging end-to-end across 1440 / 768 / 390",
    status: "run",
    cameraTarget: 1,
  },
  {
    agent: "sf-daemon",
    text: "Epic #10 shipped to staging · 11/11 tickets · 42 agents · $20.01 exact",
    status: "ok",
    cameraTarget: 1,
  },
];

export function HeroPipelineFlow() {
  const [tick, setTick] = useState(3);
  const [paused, setPaused] = useState(false);
  const [hovering, setHovering] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [offsetX, setOffsetX] = useState(0);
  const [maxScroll, setMaxScroll] = useState(0);

  const viewportRef = useRef<HTMLDivElement | null>(null);
  const railRef = useRef<HTMLDivElement | null>(null);
  const dragStateRef = useRef<{
    active: boolean;
    pointerId: number;
    startX: number;
    startOffset: number;
    moved: boolean;
  }>({
    active: false,
    pointerId: -1,
    startX: 0,
    startOffset: 0,
    moved: false,
  });

  const clampOffset = useCallback(
    (val: number, maxVal = maxScroll) => {
      if (maxVal <= 0) return 0;
      return Math.max(0, Math.min(maxVal, val));
    },
    [maxScroll]
  );

  // Measure rail overflow
  useEffect(() => {
    const measure = () => {
      const vp = viewportRef.current;
      const rail = railRef.current;
      if (!vp || !rail) return;
      const max = Math.max(0, rail.scrollWidth - vp.clientWidth);
      setMaxScroll(max);
      setOffsetX((prev) => Math.max(0, Math.min(max, prev)));
    };
    measure();
    const ro = new ResizeObserver(measure);
    if (viewportRef.current) ro.observe(viewportRef.current);
    if (railRef.current) ro.observe(railRef.current);
    return () => ro.disconnect();
  }, []);

  // Auto-advance ticks when not paused / hovered / dragging
  useEffect(() => {
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (reduced || paused || hovering || dragging) return;
    const id = window.setInterval(() => {
      setTick((prev) => (prev + 1) % TOTAL_TICKS);
    }, TICK_MS);
    return () => window.clearInterval(id);
  }, [paused, hovering, dragging]);

  // Smooth camera pan to active stage whenever tick changes (unless user is dragging)
  useEffect(() => {
    if (dragging || maxScroll <= 0) return;
    const target = TICK_LOGS[tick].cameraTarget * maxScroll;
    setOffsetX(clampOffset(target));
  }, [tick, maxScroll, dragging, clampOffset]);

  const handlePointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest("button")) return;
    dragStateRef.current = {
      active: true,
      pointerId: e.pointerId,
      startX: e.clientX,
      startOffset: offsetX,
      moved: false,
    };
    setDragging(true);
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const st = dragStateRef.current;
    if (!st.active) return;
    const dx = st.startX - e.clientX;
    if (Math.abs(dx) > 4) st.moved = true;
    setOffsetX(clampOffset(st.startOffset + dx));
  };

  const endDrag = (e: ReactPointerEvent<HTMLDivElement>) => {
    const st = dragStateRef.current;
    if (!st.active) return;
    st.active = false;
    setDragging(false);
    if (e.currentTarget.hasPointerCapture(st.pointerId)) {
      e.currentTarget.releasePointerCapture(st.pointerId);
    }
  };

  const baActive = tick <= 1;
  const baDone = tick >= 1;
  const w0Active = tick === 2;
  const w0Done = tick >= 3;
  const inboxActive = tick === 7;
  const inboxResolved = tick >= 8;
  const qcActive = tick === 8;
  const allDone = tick === 9;

  const mergedCount =
    tick < 2
      ? 0
      : tick === 2
        ? 1
        : tick <= 4
          ? 2
          : tick === 5
            ? 4
            : tick === 6
              ? 7
              : tick === 7
                ? 9
                : tick === 8
                  ? 10
                  : 11;
  const agentCount =
    tick === 0
      ? 1
      : tick === 1
        ? 2
        : tick === 2
          ? 6
          : tick === 3
            ? 14
            : tick === 4
              ? 22
              : tick === 5
                ? 29
                : tick === 6
                  ? 34
                  : tick === 7
                    ? 38
                    : tick === 8
                      ? 41
                      : 42;
  const costUsd =
    tick === 0
      ? "$0.48"
      : tick === 1
        ? "$1.12"
        : tick === 2
          ? "$3.20"
          : tick === 3
            ? "$6.80"
            : tick === 4
              ? "$10.45"
              : tick === 5
                ? "$13.60"
                : tick === 6
                  ? "$16.20"
                  : tick === 7
                    ? "$18.10"
                    : tick === 8
                      ? "$19.45"
                      : "$20.01";

  const log = TICK_LOGS[tick];
  const canScrollLeft = offsetX > 6;
  const canScrollRight = offsetX < maxScroll - 6;

  return (
    <div
      className="fp-frame"
      data-flow-frame=""
      onMouseEnter={() => setHovering(true)}
      onMouseLeave={() => setHovering(false)}
    >
      {/* Top-right Active badge */}
      <div className="before:inside-border absolute -top-15 right-14 z-[70] flex h-28 items-center gap-6 bg-ink py-6 pr-10 pl-6 text-accent before:border-ink">
        <FactoryPixelLogo className="mx-3 size-16" variant="badge" />
        <span className="text-label-tiny whitespace-nowrap">
          {paused || hovering ? "Paused · Drag ↔" : "4 Agents Active"}
        </span>
      </div>

      {/* Main brutalist bordered pipeline frame */}
      <div className="fp-shell">
        {/* Subtle dotted background tracks */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{ color: "rgba(20, 20, 20, 0.25)" }}
        >
          <span
            className="absolute h-1 w-full bg-[repeating-linear-gradient(to_right,currentColor_0_1px,transparent_1px_5px)]"
            style={{ top: "24%" }}
          />
          <span
            className="absolute h-1 w-full bg-[repeating-linear-gradient(to_right,currentColor_0_1px,transparent_1px_5px)]"
            style={{ top: "48%" }}
          />
          <span
            className="absolute h-1 w-full bg-[repeating-linear-gradient(to_right,currentColor_0_1px,transparent_1px_5px)]"
            style={{ top: "72%" }}
          />
        </div>

        {/* Edge fade hints */}
        <div
          aria-hidden="true"
          className="fp-fade-left"
          style={{ opacity: canScrollLeft ? 1 : 0 }}
        />
        <div
          aria-hidden="true"
          className="fp-fade-right"
          style={{ opacity: canScrollRight ? 1 : 0 }}
        />

        {/* Pannable & draggable 5-stage horizontal viewport */}
        <div
          className={`fp-viewport ${dragging ? "fp-viewport--dragging" : ""}`}
          onPointerCancel={endDrag}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={endDrag}
          ref={viewportRef}
        >
          <div
            className={`fp-rail ${dragging ? "fp-rail--dragging" : ""}`}
            ref={railRef}
            style={{ transform: `translate3d(${-offsetX}px, 0, 0)` }}
          >
            {/* STAGE 01: BA SESSION */}
            <button
              className={`fp-card ${baActive ? "fp-card--active" : ""}`}
              onClick={() => setTick(0)}
              style={{ width: "228px" }}
              type="button"
            >
              <div className="flex items-center justify-between gap-8 text-mono-tiny">
                <span className="fp-pill">01 · BA</span>
                <span
                  style={{
                    color: baActive ? "var(--color-status-ok)" : undefined,
                    opacity: baDone || baActive ? 1 : 0.6,
                  }}
                >
                  {baDone ? "EPIC #10" : "DRAFTING"}
                </span>
              </div>
              <div>
                <p className="font-mono text-mono-small font-medium">/spec</p>
                <p className="fp-sub">Request to GitHub epic</p>
              </div>
              <div className="fp-steps">
                <div
                  className={`fp-step-item ${
                    tick === 0
                      ? "fp-step-item--active"
                      : "fp-step-item--done"
                  }`}
                >
                  <span className="flex items-center gap-6">
                    <span className="fp-step-dot" />
                    1. Clarify &amp; spec
                  </span>
                  <span>BA</span>
                </div>
                <div
                  className={`fp-step-item ${
                    tick === 1
                      ? "fp-step-item--active"
                      : tick > 1
                        ? "fp-step-item--done"
                        : ""
                  }`}
                >
                  <span className="flex items-center gap-6">
                    <span className="fp-step-dot" />
                    2. Prototype
                  </span>
                  <span>HTML</span>
                </div>
                <div
                  className={`fp-step-item ${
                    tick >= 1 ? "fp-step-item--done" : ""
                  }`}
                >
                  <span className="flex items-center gap-6">
                    <span className="fp-step-dot" />
                    3. Split slices
                  </span>
                  <span>11 issues</span>
                </div>
              </div>
            </button>

            {/* CONNECTOR 01 -> 02 */}
            <div aria-hidden="true" className="fp-connector">
              <div
                className="h-1 w-full"
                style={{ backgroundColor: "rgba(20, 20, 20, 0.5)" }}
              />
              {tick >= 1 && (
                <span
                  className="factory-wire-pulse absolute left-0 bg-ink"
                  style={{ width: "8px", height: "4px" }}
                />
              )}
            </div>

            {/* STAGE 02: WAVE 0 FOUNDATION */}
            <button
              className={`fp-card ${w0Active ? "fp-card--active" : ""}`}
              onClick={() => setTick(2)}
              style={{ width: "224px" }}
              type="button"
            >
              <div className="flex items-center justify-between gap-8 text-mono-tiny">
                <span className="fp-pill">02 · WAVE 0</span>
                <span
                  style={{
                    color: w0Active ? "var(--color-status-ok)" : undefined,
                    opacity: w0Done || w0Active ? 1 : 0.6,
                  }}
                >
                  {w0Done ? "PASS" : w0Active ? "BUILD" : "QUEUED"}
                </span>
              </div>
              <div>
                <p className="font-mono text-mono-small font-medium">
                  #11 foundation
                </p>
                <p className="fp-sub">Shared rails before parallel run</p>
              </div>
              <div className="fp-steps">
                <div
                  className={`fp-step-item ${
                    w0Done
                      ? "fp-step-item--done"
                      : w0Active
                        ? "fp-step-item--active"
                        : ""
                  }`}
                >
                  <span className="flex items-center gap-6">
                    <span className="fp-step-dot" />
                    1. Contracts
                  </span>
                  <span>TaskRepo</span>
                </div>
                <div
                  className={`fp-step-item ${
                    w0Done
                      ? "fp-step-item--done"
                      : w0Active
                        ? "fp-step-item--active"
                        : ""
                  }`}
                >
                  <span className="flex items-center gap-6">
                    <span className="fp-step-dot" />
                    2. Slots &amp; registry
                  </span>
                  <span>0 conflicts</span>
                </div>
                <div
                  className={`fp-step-item ${
                    w0Done ? "fp-step-item--done" : ""
                  }`}
                >
                  <span className="flex items-center gap-6">
                    <span className="fp-step-dot" />
                    3. Test harness
                  </span>
                  <span>4/4</span>
                </div>
              </div>
            </button>

            {/* FAN-OUT CONNECTOR 02 -> 03 */}
            <div aria-hidden="true" className="fp-connector fp-connector--fan">
              <svg
                className="size-full"
                fill="none"
                preserveAspectRatio="none"
                style={{ color: "rgba(20, 20, 20, 0.5)" }}
                viewBox="0 0 32 232"
              >
                <path
                  d="M0 116 H14 V25 H32 M14 116 V85 H32 M14 116 V147 H32 M14 116 V207 H32"
                  stroke="currentColor"
                  strokeWidth="1.25"
                />
              </svg>
            </div>

            {/* STAGE 03: 4 PARALLEL WORKTREES WITH 4 MICRO-STEPS EACH */}
            <div className="fp-tracks">
              {TRACKS.map((track) => {
                const isRowActive =
                  tick >= track.testTick && tick <= track.mergeTick;

                const getPhaseState = (phase: MicroPhase) => {
                  const phaseTick =
                    phase === "TEST"
                      ? track.testTick
                      : phase === "CODE"
                        ? track.codeTick
                        : phase === "REV"
                          ? track.revTick
                          : track.mergeTick;

                  if (
                    phase === "CODE" &&
                    track.failCodeTick !== undefined &&
                    tick === track.failCodeTick
                  ) {
                    return "fail";
                  }
                  if (tick > phaseTick) return "done";
                  if (tick === phaseTick) return "active";
                  return "idle";
                };

                return (
                  <button
                    className={`fp-track-row ${
                      isRowActive ? "fp-track-row--active" : ""
                    }`}
                    key={track.id}
                    onClick={() => setTick(track.testTick)}
                    type="button"
                  >
                    <span className="fp-wave-tag">{track.wave}</span>

                    <span className="min-w-0 flex-1 truncate text-left">
                      <span className="font-medium">{track.title}</span>
                      <span
                        className="ml-8"
                        style={{ fontSize: "11px", opacity: 0.55 }}
                      >
                        {track.owns}
                      </span>
                    </span>

                    <span className="fp-micro-steps">
                      {MICRO_PHASES.map((phase) => {
                        const st = getPhaseState(phase);
                        const cls =
                          st === "fail"
                            ? "fp-micro-pill fp-micro-pill--fail"
                            : st === "active"
                              ? "fp-micro-pill fp-micro-pill--active"
                              : st === "done"
                                ? "fp-micro-pill fp-micro-pill--done"
                                : "fp-micro-pill";
                        return (
                          <span className={cls} key={phase}>
                            {phase}
                          </span>
                        );
                      })}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* FAN-IN CONNECTOR 03 -> 04 */}
            <div aria-hidden="true" className="fp-connector fp-connector--fan">
              <svg
                className="size-full"
                fill="none"
                preserveAspectRatio="none"
                style={{ color: "rgba(20, 20, 20, 0.5)" }}
                viewBox="0 0 32 232"
              >
                <path
                  d="M0 25 H18 V116 H32 M0 85 H18 M0 147 H18 M0 207 H18 V116"
                  stroke="currentColor"
                  strokeWidth="1.25"
                />
              </svg>
            </div>

            {/* STAGE 04: DECISION INBOX */}
            <button
              className={`fp-card ${inboxActive ? "fp-card--active" : ""}`}
              onClick={() => setTick(7)}
              style={{ width: "212px" }}
              type="button"
            >
              <div className="flex items-center justify-between gap-8 text-mono-tiny">
                <span className="fp-pill">04 · INBOX</span>
                <span
                  style={{
                    color: inboxActive ? "var(--color-status-ok)" : undefined,
                    opacity: inboxActive || inboxResolved ? 1 : 0.6,
                  }}
                >
                  {inboxResolved
                    ? "RESOLVED"
                    : inboxActive
                      ? "1 ITEM"
                      : "STANDBY"}
                </span>
              </div>
              <div>
                <p className="font-mono text-mono-small font-medium">
                  Decision Inbox
                </p>
                <p className="fp-sub">Humans only at the edges</p>
              </div>
              <div className="fp-steps">
                <div
                  className={`fp-step-item ${
                    inboxResolved
                      ? "fp-step-item--done"
                      : inboxActive
                        ? "fp-step-item--active"
                        : ""
                  }`}
                >
                  <span className="flex items-center gap-6">
                    <span className="fp-step-dot" />
                    1. #14 sort rule?
                  </span>
                  <span>Choice</span>
                </div>
                <div
                  className={`fp-step-item ${
                    inboxResolved ? "fp-step-item--done" : ""
                  }`}
                >
                  <span className="flex items-center gap-6">
                    <span className="fp-step-dot" />
                    2. Inject &amp; retry
                  </span>
                  <span>Auto</span>
                </div>
              </div>
            </button>

            {/* CONNECTOR 04 -> 05 */}
            <div aria-hidden="true" className="fp-connector">
              <div
                className="h-1 w-full"
                style={{ backgroundColor: "rgba(20, 20, 20, 0.5)" }}
              />
              {tick >= 8 && (
                <span
                  className="factory-wire-pulse absolute left-0 bg-ink"
                  style={{ width: "8px", height: "4px" }}
                />
              )}
            </div>

            {/* STAGE 05: STAGING & PLAYWRIGHT QC */}
            <button
              className={`fp-card ${qcActive || allDone ? "fp-card--active" : ""}`}
              onClick={() => setTick(8)}
              style={{ width: "242px" }}
              type="button"
            >
              <div className="flex items-center justify-between gap-8 text-mono-tiny">
                <span className="fp-pill">05 · STAGING</span>
                <span
                  style={{
                    color:
                      qcActive || allDone ? "var(--color-status-ok)" : undefined,
                    opacity: qcActive || allDone ? 1 : 0.6,
                  }}
                >
                  {allDone ? "READY" : qcActive ? "QC RUN" : "SYNCING"}
                </span>
              </div>

              <div>
                <p className="font-mono text-mono-small font-medium">
                  Playwright QC
                </p>
                <p className="fp-sub">
                  {allDone
                    ? "All criteria verified in browser"
                    : "Continuous merge + E2E check"}
                </p>
              </div>

              <div className="fp-stats">
                <div>
                  <span className="block" style={{ opacity: 0.55 }}>
                    Tickets
                  </span>
                  <span className="font-medium tabular-nums">
                    {mergedCount}/11
                  </span>
                </div>
                <div>
                  <span className="block" style={{ opacity: 0.55 }}>
                    Agents
                  </span>
                  <span className="font-medium tabular-nums">{agentCount}</span>
                </div>
                <div>
                  <span className="block" style={{ opacity: 0.55 }}>
                    Spend
                  </span>
                  <span className="font-medium tabular-nums">{costUsd}</span>
                </div>
              </div>
            </button>
          </div>
        </div>

        {/* Bottom live stream ticker + step controls */}
        <div className="fp-ticker">
          <div className="flex min-w-0 items-center gap-10">
            <span
              className="inline-block size-6 shrink-0"
              style={{
                backgroundColor:
                  log.status === "warn"
                    ? "var(--color-status-error)"
                    : "var(--color-status-ok)",
              }}
            />
            <span className="shrink-0 text-accent">{log.agent}</span>
            <span className="truncate" style={{ opacity: 0.82 }}>
              {log.text}
            </span>
          </div>

          <div className="flex shrink-0 items-center gap-8">
            <div className="flex items-center gap-4">
              <button
                aria-label="Previous step"
                className="fp-nav-btn"
                onClick={() =>
                  setTick((prev) => (prev - 1 + TOTAL_TICKS) % TOTAL_TICKS)
                }
                type="button"
              >
                ←
              </button>
              <button
                aria-label={paused ? "Resume pipeline" : "Pause pipeline"}
                className="fp-nav-btn"
                onClick={() => setPaused((p) => !p)}
                type="button"
              >
                {paused ? "Play" : "Pause"}
              </button>
              <button
                aria-label="Next step"
                className="fp-nav-btn"
                onClick={() => setTick((prev) => (prev + 1) % TOTAL_TICKS)}
                type="button"
              >
                →
              </button>
            </div>

            <div className="hidden items-center gap-4 md:flex">
              {Array.from({ length: TOTAL_TICKS }).map((_, i) => (
                <button
                  aria-label={`Jump to step ${i + 1}`}
                  className={`fp-dot ${
                    i === tick
                      ? "fp-dot--active"
                      : i < tick
                        ? "fp-dot--past"
                        : ""
                  }`}
                  key={i}
                  onClick={() => setTick(i)}
                  type="button"
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
