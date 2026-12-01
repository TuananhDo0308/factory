"use client";

import type React from "react";
import { useEffect, useState } from "react";

const TABS = [
  {
    id: "spec",
    title: "Spec Session",
    subtitle: "Request to GitHub epic",
    description:
      "Start with a plain chat request via /spec. Nexora clarifies scope with clickable options, draws a clickable prototype at 1440 / 768 / 390, and publishes an epic of ready tickets.",
    badge: "/SPEC",
    headerTitle: "Epic #10 · claude-todo",
    headerStatus: "PUBLISHED",
    rows: [
      { left: "Prompt", right: "Todo app + accounts + drag reorder", tone: "normal" as const },
      { left: "Scope Q&A", right: "4 questions answered · saved to said.md", tone: "normal" as const },
      { left: "Prototype", right: "6 clickable screens · 1440 / 768 / 390", tone: "active" as const },
      { left: "GitHub Epic", right: "11 vertical slices · 3 waves · 0 overlap", tone: "active" as const },
    ],
    footerLeft: "spec-agent · 2m 14s",
    footerRight: "$1.18 exact",
  },
  {
    id: "worktrees",
    title: "Parallel Worktrees",
    subtitle: "Up to 4 tickets at once",
    description:
      "Click Run epic and the orchestrator schedules tickets by dependency wave. Each ticket gets an isolated git worktree with exclusive file ownership — zero merge chaos.",
    badge: "WORKTREES",
    headerTitle: "Wave 1 · 4 active runners",
    headerStatus: "RUNNING",
    rows: [
      { left: "wt/12-add-task", right: "owns features/add-task/**", tone: "active" as const },
      { left: "wt/13-toggle-done", right: "owns features/toggle-done/**", tone: "active" as const },
      { left: "wt/14-filter", right: "owns features/filter/**", tone: "active" as const },
      { left: "wt/16-accounts", right: "owns features/accounts/**", tone: "normal" as const },
    ],
    footerLeft: "check-batch verified · 0 file collisions",
    footerRight: "4× parallel",
  },
  {
    id: "gates",
    title: "Test-First & QC",
    subtitle: "Red-green, reviewed, verified",
    description:
      "Every implementer writes a failing test per acceptance criterion before code. Script gates, size-based diff review, and browser Playwright QC verify staging end to end.",
    badge: "GATES",
    headerTitle: "#12 add-task · size S",
    headerStatus: "MERGED",
    rows: [
      { left: "1. Red test", right: "C5 failed (empty title guard missing)", tone: "warn" as const },
      { left: "2. Implement", right: "Patched src/features/add-task/form.tsx", tone: "normal" as const },
      { left: "3. Script gate", right: "Vitest 14/14 PASS · lint & types PASS", tone: "active" as const },
      { left: "4. Review & QC", right: "Approved → merged → Playwright verified", tone: "active" as const },
    ],
    footerLeft: "staging updated · main untouched",
    footerRight: "$1.42 exact",
  },
  {
    id: "inbox",
    title: "Decision Inbox",
    subtitle: "Humans only at the edges",
    description:
      "When a ticket hits a real ambiguity, it pauses and surfaces in your Inbox with clickable choices. Your answer feeds straight back into the Claude Code run and retries the ticket.",
    badge: "INBOX",
    headerTitle: "#14 filter-search · needs decision",
    headerStatus: "1 OPEN",
    rows: [
      { left: "Question", right: "Keep completed tasks when filtering High?", tone: "warn" as const },
      { left: "[✓] Option A", right: "Keep visible, dimmed at 50% opacity", tone: "active" as const },
      { left: "[ ] Option B", right: "Hide completed tasks automatically", tone: "normal" as const },
      { left: "Next action", right: "Inject choice → retry #14 → merge", tone: "normal" as const },
    ],
    footerLeft: "Click once · runner resumes automatically",
    footerRight: "0 manual edits",
  },
] as const;

const AUTO_MS = 5500;

export function LoopSection() {
  const [activeIdx, setActiveIdx] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced || paused) return;
    const id = window.setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % TABS.length);
    }, AUTO_MS);
    return () => window.clearInterval(id);
  }, [paused]);

  const current = TABS[activeIdx];

  return (
    <section
      aria-labelledby="loop-section-title"
      className="bg-paper pt-140 xl:pt-252"
      data-section-accent="1"
      id="loop"
    >
      <div className="container-narrow">
        <div className="relative flex flex-wrap items-center justify-between gap-x-20 gap-y-16">
          <p className="relative flex text-mono-tiny after:absolute after:-right-6 after:-bottom-6 after:size-6 after:bg-ink text-accent-bg">
            <span className="bg-ink px-8 py-2">THE PIPELINE</span>
          </p>
          <span
            aria-hidden="true"
            className="h-20 w-40 bg-ink max-xl:hidden"
          ></span>
          <span
            aria-hidden="true"
            className="absolute -top-6 -right-6 size-6 bg-ink max-xl:hidden"
          ></span>
        </div>

        <div
          className="mt-32 xl:mt-48 xl:grid xl:h-600 xl:grid-cols-[568fr_520fr] xl:grid-rows-[auto_1fr] xl:gap-x-68"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
        >
          {/* Heading + intro on right */}
          <div className="xl:col-start-2 xl:row-start-1">
            <h2
              className="text-ink text-title-h2 xl:text-title-h1"
              id="loop-section-title"
            >
              <span className="block">One request becomes</span>
              <span className="inline-flex items-stretch gap-8 pl-12 max-xl:mt-8 xl:pl-24">
                <span className="bg-ink px-8 text-accent-bg">
                  a shipped epic.
                </span>
                <span aria-hidden="true" className="w-12 bg-ink"></span>
              </span>
            </h2>
            <p className="mt-28 max-w-480 text-body-x-large text-ink xl:mt-20">
              Nexora splits your request into conflict-free vertical slices
              before any agent writes a line of code, then streams every tool
              call, token, and dollar live.
            </p>
          </div>

          {/* Synchronized 4-tab visual card on left */}
          <div className="w-full max-w-568 max-xl:mt-36 xl:col-start-1 xl:row-span-2 xl:row-start-1">
            <div className="relative isolate overflow-hidden before:z-40 before:border-ink before:inner-border rounded-[1px] bg-accent-bg max-xl:h-600 xl:aspect-[568/600] @container">
              <div className="absolute inset-0 max-xl:left-1/2 max-xl:-translate-x-1/2 max-xl:w-568">
                <div
                  className="absolute"
                  style={{ inset: "0%" } as React.CSSProperties}
                >
                  <img
                    alt=""
                    className="absolute inset-0 size-full max-w-none"
                    draggable="false"
                    src="/assets/fisheye.svg"
                    style={
                      {
                        height: "100.16666666666667%",
                        left: "-0.08802816901408451%",
                        top: "-0.08333333333333334%",
                        width: "100.17605633802818%",
                      } as React.CSSProperties
                    }
                  />
                </div>
              </div>

              <div className="absolute inset-0 z-20">
                <div className="loop-card" key={current.id}>
                  <div className="loop-card-head">
                    <div className="flex items-center gap-10">
                      <span className="loop-badge">{current.badge}</span>
                      <span style={{ color: "#55c98a" }}>
                        {current.headerTitle}
                      </span>
                    </div>
                    <span
                      style={{
                        fontSize: "10px",
                        color:
                          current.id === "inbox" ? "#e5a31b" : "#55c98a",
                      }}
                    >
                      ● {current.headerStatus}
                    </span>
                  </div>

                  <div className="loop-card-body">
                    {current.rows.map((row) => (
                      <div
                        className={`loop-row ${
                          row.tone === "active"
                            ? "loop-row--active"
                            : row.tone === "warn"
                              ? "loop-row--warn"
                              : ""
                        }`}
                        key={row.left}
                      >
                        <span
                          style={{
                            color:
                              row.tone === "warn"
                                ? "#e5483b"
                                : row.tone === "active"
                                  ? "#55c98a"
                                  : "#a1a1aa",
                            flexShrink: 0,
                          }}
                        >
                          {row.left}
                        </span>
                        <span
                          className="truncate"
                          style={{ color: "#f4f4f5", textAlign: "right" }}
                        >
                          {row.right}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="loop-card-foot">
                    <span>{current.footerLeft}</span>
                    <span style={{ color: "#55c98a" }}>
                      {current.footerRight}
                    </span>
                  </div>
                </div>
              </div>

              <div
                aria-hidden="true"
                className="absolute inset-x-0 top-0 z-30 min-h-8 bg-ink h-[4%]"
              ></div>
              <div
                aria-hidden="true"
                className="absolute inset-x-0 bottom-0 z-30 min-h-8 bg-ink h-[4%]"
              ></div>
            </div>
          </div>

          {/* 4 Interactive Tabs on right */}
          <div className="mt-24 xl:col-start-2 xl:row-start-2 xl:mt-0 xl:self-end">
            <div
              aria-labelledby="loop-section-title"
              aria-orientation="vertical"
              className="flex flex-col items-start"
              data-managed-tabs="true"
              role="tablist"
            >
              {TABS.map((tab, idx) => {
                const isActive = idx === activeIdx;
                return (
                  <div className="loop-tab-item" key={tab.id} role="presentation">
                    <button
                      aria-selected={isActive}
                      className="loop-tab-btn text-label-large"
                      onClick={() => setActiveIdx(idx)}
                      role="tab"
                      tabIndex={isActive ? 0 : -1}
                      type="button"
                    >
                      <span className="font-medium">{tab.title}</span>
                      <span className="text-body-default text-ink/50">
                        {tab.subtitle}
                      </span>
                    </button>

                    {isActive && (
                      <div className="pb-20">
                        <p className="text-body-large text-faint">
                          {tab.description}
                        </p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
