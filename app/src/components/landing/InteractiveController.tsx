"use client";

import { useEffect } from "react";

const TAB_DURATION_MS = 5500;

const COMMAND_MODES = [
  {
    label: "Prompt",
    text: "/spec Build a todo app with accounts, lists, due dates, and drag-to-reorder.",
    copy: "/spec Build a todo app with accounts, lists, due dates, and drag-to-reorder.",
  },
  {
    label: "CLI",
    text: "$ curl -fsSL http://localhost:8787/install.sh | bash",
    copy: "curl -fsSL http://localhost:8787/install.sh | bash",
  },
] as const;

interface RepairScenario {
  id: string;
  failedStatus: string;
  repairPath: (p: string) => string;
  steps: Array<{
    stage: "investigating" | "diagnosis" | "resolution" | "retrying" | "success";
    duration: number;
    title: string;
    detail: (method: string, repairedPath: string) => string;
    icon: "spinner" | "alert" | "wrench" | "retry" | "check";
  }>;
}

const REPAIR_SCENARIOS: RepairScenario[] = [
  {
    id: "test-failure",
    failedStatus: "FAIL",
    repairPath: (p) => p,
    steps: [
      {
        stage: "investigating",
        duration: 1900,
        title: "Running acceptance tests...",
        detail: () => "Criterion C5 failed in worktree",
        icon: "spinner",
      },
      {
        stage: "diagnosis",
        duration: 1300,
        title: "Test failure isolated",
        detail: () => "Missing empty-input guard",
        icon: "alert",
      },
      {
        stage: "resolution",
        duration: 1300,
        title: "Implementer patched slice",
        detail: (m, rp) => `${m} · ${rp}`,
        icon: "wrench",
      },
      {
        stage: "retrying",
        duration: 1200,
        title: "Re-running script gate...",
        detail: () => "Vitest + Playwright JSON check",
        icon: "retry",
      },
      {
        stage: "success",
        duration: 1300,
        title: "Merged into staging",
        detail: () => "PASS · All criteria green",
        icon: "check",
      },
    ],
  },
  {
    id: "review-finding",
    failedStatus: "REV",
    repairPath: (p) => p,
    steps: [
      {
        stage: "investigating",
        duration: 1900,
        title: "Code reviewer auditing...",
        detail: () => "Size M ticket diff in worktree",
        icon: "spinner",
      },
      {
        stage: "diagnosis",
        duration: 1300,
        title: "Edge case flagged",
        detail: () => "Keyboard shortcut conflict found",
        icon: "alert",
      },
      {
        stage: "resolution",
        duration: 1300,
        title: "Fix applied in worktree",
        detail: () => "Added regression test + patch",
        icon: "wrench",
      },
      {
        stage: "retrying",
        duration: 1200,
        title: "Re-running review gate...",
        detail: () => "lint · typecheck · unit tests",
        icon: "retry",
      },
      {
        stage: "success",
        duration: 1300,
        title: "Merged into staging",
        detail: () => "PASS · Approved by reviewer",
        icon: "check",
      },
    ],
  },
  {
    id: "decision-needed",
    failedStatus: "WAIT",
    repairPath: (p) => p,
    steps: [
      {
        stage: "investigating",
        duration: 1900,
        title: "Checking ticket spec...",
        detail: () => "Ambiguous acceptance criterion",
        icon: "spinner",
      },
      {
        stage: "diagnosis",
        duration: 1300,
        title: "Sent to Decision Inbox",
        detail: () => "Waiting on human choice",
        icon: "alert",
      },
      {
        stage: "resolution",
        duration: 1300,
        title: "Decision received",
        detail: () => "Answer injected into Claude run",
        icon: "wrench",
      },
      {
        stage: "retrying",
        duration: 1200,
        title: "Retrying ticket...",
        detail: () => "Running browser QC on staging",
        icon: "retry",
      },
      {
        stage: "success",
        duration: 1300,
        title: "Merged into staging",
        detail: () => "PASS · Verified by QC",
        icon: "check",
      },
    ],
  },
];

function getTooltipIconSvg(icon: string): string {
  if (icon === "spinner") {
    return `<svg aria-hidden="true" class="size-full animate-spin" fill="none" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg"><path d="M17.7083 10C17.7083 14.2572 14.2572 17.7083 10 17.7083C5.74281 17.7083 2.29167 14.2572 2.29167 10C2.29167 5.74281 5.74281 2.29167 10 2.29167C14.2572 2.29167 17.7083 5.74281 17.7083 10Z" stroke="#737373" stroke-width="1.25"/><path d="M17.7083 10C17.7083 14.2572 14.2572 17.7083 10 17.7083" stroke="#FFF67C" stroke-width="1.25"/></svg>`;
  }
  if (icon === "check") {
    return `<svg aria-hidden="true" class="size-full" fill="none" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg"><path d="M10 17.7087C14.2572 17.7087 17.7083 14.2575 17.7083 10.0003C17.7083 5.74313 14.2572 2.29199 10 2.29199C5.74281 2.29199 2.29167 5.74313 2.29167 10.0003C2.29167 14.2575 5.74281 17.7087 10 17.7087Z" stroke="#AFF9A3" stroke-linecap="square" stroke-width="1.25"/><path d="M12.5 7.91699L8.74999 12.5003L7.08333 10.8337" stroke="#AFF9A3" stroke-linecap="square" stroke-width="1.25"/></svg>`;
  }
  if (icon === "alert") {
    return `<svg aria-hidden="true" class="size-full" fill="none" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg"><path d="M13.125 14.375H18.5417V5.625H13.125M6.875 14.375H1.45833V5.625H6.875" stroke="#FFF67C" stroke-width="1.25"/><path d="M10 6.5V10.5M10 13.2V13.8" stroke="#FFF67C" stroke-linecap="square" stroke-width="1.25"/></svg>`;
  }
  return `<svg aria-hidden="true" class="size-full" fill="none" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg"><rect x="3" y="3" width="14" height="14" stroke="#FFF67C" stroke-width="1.25"/><path d="M7 10H13M10 7V13" stroke="#FFF67C" stroke-linecap="square" stroke-width="1.25"/></svg>`;
}

export function InteractiveController() {
  useEffect(() => {
    const cleanups: Array<() => void> = [];
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    const finePointer = window.matchMedia(
      "(hover: hover) and (pointer: fine)"
    ).matches;

    // =========================================================================
    // 2. HERO REQUEST FLOW (Exact slowdown + 404/401/429 error + 272x60 tooltip
    //    + status scramble + sparkles + self-heal to 200)
    // =========================================================================
    const flowSurface = document.querySelector<HTMLElement>(
      ".HeroRequestFlowPrototype-module__cWg4nW__surface"
    );

    if (flowSurface) {
      flowSurface.setAttribute("data-visible", "");
      flowSurface.setAttribute("data-run-surface", "");

      const sideWires = Array.from(
        flowSurface.querySelectorAll<HTMLElement>(
          ".HeroRequestFlowPrototype-module__cWg4nW__sideWire"
        )
      );
      const rows = Array.from(
        flowSurface.querySelectorAll<HTMLElement>(
          ".HeroRequestFlowPrototype-module__cWg4nW__structuredRow"
        )
      );
      const repairCards = Array.from(
        flowSurface.querySelectorAll<HTMLElement>("[data-repair-id]")
      );

      const setPlaybackRate = (el: HTMLElement | null, rate: number) => {
        if (!el || !el.getAnimations) return;
        for (const anim of el.getAnimations({ subtree: false })) {
          try {
            if ("updatePlaybackRate" in anim && anim.updatePlaybackRate) {
              anim.updatePlaybackRate(rate);
            } else {
              anim.playbackRate = rate;
            }
          } catch {
            // ignore
          }
        }
      };

      const setFlowSlowed = (activeRow: HTMLElement | null, slowed: boolean) => {
        const rate = slowed ? 0.45 : 1;
        if (activeRow) setPlaybackRate(activeRow, rate);
        for (const w of sideWires) setPlaybackRate(w, rate);
      };

      const scrambleNumber = (el: HTMLElement, target: string) => {
        const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
        let step = 0;
        const id = window.setInterval(() => {
          step += 1;
          if (step >= 5) {
            el.textContent = target;
            window.clearInterval(id);
            return;
          }
          el.textContent = target
            .split("")
            .map((ch) =>
              /[A-Za-z0-9]/.test(ch)
                ? chars[Math.floor(Math.random() * chars.length)]
                : ch
            )
            .join("");
        }, 45);
        cleanups.push(() => window.clearInterval(id));
      };

      const spawnCardSparkles = (card: HTMLElement) => {
        const colors = ["#fff67c", "#aff9a3", "#feb4f1", "#a0e9fd"];
        for (let i = 0; i < 6; i++) {
          const sp = document.createElement("span");
          const angle = (Math.PI * 2 * i) / 6 + Math.random() * 0.5;
          const dist = 18 + Math.random() * 24;
          sp.style.cssText = `
            position:absolute;
            left:${50 + (Math.random() - 0.5) * 70}%;
            top:${50 + (Math.random() - 0.5) * 60}%;
            width:4px;
            height:4px;
            background:${colors[i % colors.length]};
            pointer-events:none;
            z-index:50;
            transition:transform 420ms ease-out, opacity 420ms ease-out;
          `;
          card.appendChild(sp);
          requestAnimationFrame(() => {
            sp.style.transform = `translate(${Math.cos(angle) * dist}px, ${Math.sin(angle) * dist}px)`;
            sp.style.opacity = "0";
          });
          window.setTimeout(() => sp.remove(), 460);
        }
      };

      let busy = false;
      let scenarioIdx = 0;

      const runRepairOnCard = (card: HTMLElement) => {
        if (busy) return;
        busy = true;

        const row = card.closest<HTMLElement>(
          ".HeroRequestFlowPrototype-module__cWg4nW__structuredRow"
        );
        const inner = card.querySelector<HTMLElement>(":scope > div");
        if (!inner) {
          busy = false;
          return;
        }

        const spans = inner.querySelectorAll<HTMLElement>(":scope > span");
        const methodEl = spans[0];
        const pathEl = spans[1];
        const dotEl = spans[2];
        const statusEl = spans[3];
        if (!methodEl || !pathEl || !statusEl) {
          busy = false;
          return;
        }

        const scenario = REPAIR_SCENARIOS[scenarioIdx % REPAIR_SCENARIOS.length];
        scenarioIdx += 1;

        const origMethod = methodEl.textContent || "W1";
        const origPath = pathEl.textContent || "#12 add-task";
        const origStatus = statusEl.textContent || "PASS";
        const repairedPath = scenario.repairPath(origPath);

        const origInnerClass = inner.className;
        const origMethodClass = methodEl.className;
        const origStatusClass = statusEl.className;
        const origDotClass = dotEl?.className || "";

        // Bring row & card to top z-index and slow down flow
        if (row) {
          row.classList.remove("z-10");
          row.classList.add("z-30");
        }
        card.classList.add("z-30");
        setFlowSlowed(row, true);

        // Apply exact highlightedRequest error classes
        inner.className =
          "before:inside-border relative z-30 flex h-40 w-full shrink-0 items-center gap-10 px-10 text-mono-small transition-colors before:transition-colors HeroRequestFlowPrototype-module__cWg4nW__highlightedRequest bg-ink text-paper before:border-ink/0";
        methodEl.className =
          "before:inside-border relative shrink-0 px-9 py-2 text-mono-tiny transition-colors before:transition-colors bg-ink text-status-ok before:border-status-ok";
        statusEl.className =
          "before:inside-border relative shrink-0 px-9 py-2 text-mono-tiny transition-colors before:transition-colors bg-ink text-status-error before:border-status-error";
        if (dotEl) dotEl.className = "transition-opacity opacity-20";

        scrambleNumber(statusEl, scenario.failedStatus);

        // Create exact 272x60 tooltip box above card
        const tooltipHost = document.createElement("div");
        tooltipHost.className =
          "absolute -top-72 left-1/2 z-40 h-60 w-272 -translate-x-1/2 pointer-events-none";
        const tooltipBox = document.createElement("div");
        tooltipBox.className =
          "restless-flow-tooltip absolute inset-0 overflow-clip bg-ink text-paper flex items-start gap-10 p-10";
        tooltipHost.appendChild(tooltipBox);
        card.appendChild(tooltipHost);

        const renderStep = (step: RepairScenario["steps"][number]) => {
          tooltipBox.innerHTML = `
            <span class="block size-20 shrink-0">${getTooltipIconSvg(step.icon)}</span>
            <span class="flex min-w-0 flex-col px-4">
              <span class="text-label-small text-paper truncate">${step.title}</span>
              <span class="text-body-small text-paper/60 truncate">${step.detail(origMethod, repairedPath)}</span>
            </span>
          `;
        };

        let elapsed = 0;
        const timers: number[] = [];

        scenario.steps.forEach((step) => {
          const t = window.setTimeout(() => {
            renderStep(step);
            if (step.stage === "diagnosis" || step.stage === "resolution") {
              spawnCardSparkles(card);
            }
            if (step.stage === "success") {
              pathEl.textContent = repairedPath;
              statusEl.className =
                "before:inside-border relative shrink-0 px-9 py-2 text-mono-tiny transition-colors before:transition-colors bg-ink text-status-ok before:border-status-ok";
              scrambleNumber(statusEl, "PASS");
              spawnCardSparkles(card);
            }
          }, elapsed);
          timers.push(t);
          elapsed += step.duration;
        });

        // Finish & restore
        const endTimer = window.setTimeout(() => {
          tooltipHost.remove();
          inner.className = origInnerClass;
          methodEl.className = origMethodClass;
          statusEl.className = origStatusClass;
          if (dotEl) dotEl.className = origDotClass;
          pathEl.textContent = repairedPath;
          statusEl.textContent = origStatus;
          card.classList.remove("z-30");
          if (row) {
            row.classList.remove("z-30");
            row.classList.add("z-10");
          }
          setFlowSlowed(row, false);
          busy = false;
        }, elapsed);
        timers.push(endTimer);

        cleanups.push(() => {
          timers.forEach((id) => window.clearTimeout(id));
          tooltipHost.remove();
        });
      };

      if (!prefersReducedMotion && repairCards.length > 0) {
        const pickCenterCard = () => {
          if (busy) return;
          const surfaceRect = flowSurface.getBoundingClientRect();
          if (surfaceRect.bottom < 0 || surfaceRect.top > window.innerHeight) {
            return;
          }
          const targetX = surfaceRect.left + surfaceRect.width * 0.42;
          let best: HTMLElement | null = null;
          let bestDist = Infinity;

          for (const card of repairCards) {
            const r = card.getBoundingClientRect();
            if (r.width === 0) continue;
            const cx = r.left + r.width / 2;
            const dist = Math.abs(cx - targetX);
            if (dist < bestDist && dist < surfaceRect.width * 0.28) {
              bestDist = dist;
              best = card;
            }
          }
          if (best) runRepairOnCard(best);
        };

        const initT = window.setTimeout(pickCenterCard, 800);
        const poll = window.setInterval(pickCenterCard, 900);
        cleanups.push(() => {
          window.clearTimeout(initT);
          window.clearInterval(poll);
        });
      }

      // Keep rows reference used
      void rows;
    }

    // =========================================================================
    // 3. FOOTER: Giant "Restless" Mosaic Square Hover + Ricochet Block
    //    + Kinetic Logo SVG + Footer Column Link Marker
    // =========================================================================
    const footerEl = document.querySelector<HTMLElement>("footer");
    const footerCanvas = footerEl?.querySelector<HTMLCanvasElement>(
      "canvas.pointer-events-none.absolute.inset-0.z-20"
    );
    const footerWordmarkWrap = footerEl?.querySelector<HTMLElement>(
      'div[class*="aspect-[1156/180]"]'
    );

    if (footerEl && footerWordmarkWrap) {
      // 3a. Giant "Nexora" Wordmark: 4-Color Outlined Mosaic + Square Cursor + Ricochet!
      // (Footer pixel logo animation is handled natively by FactoryPixelLogo CSS)
      const wordmarkSpan = footerWordmarkWrap.querySelector<HTMLElement>(
        'span[class*="text-[18.125cqw]"]'
      );

      interface RicochetBox {
        x: number;
        y: number;
        vx: number;
        vy: number;
        size: number;
        bounces: number;
        maxBounces: number;
      }
      const ricochets: RicochetBox[] = [];

      if (wordmarkSpan && footerCanvas && finePointer && !prefersReducedMotion) {
        footerCanvas.style.opacity = "1";
        const fctx = footerCanvas.getContext("2d");

        // Build overlay container inside wordmarkSpan for the 4 colored mosaic layers + cursor box
        const overlay = document.createElement("span");
        overlay.setAttribute("aria-hidden", "true");
        overlay.className = "pointer-events-none absolute inset-0 overflow-visible";

        const mosaicCanvas = document.createElement("canvas");
        mosaicCanvas.className = "pointer-events-none absolute inset-0 size-full";
        overlay.appendChild(mosaicCanvas);

        const cursorSvg = document.createElementNS(
          "http://www.w3.org/2000/svg",
          "svg"
        );
        cursorSvg.setAttribute("aria-hidden", "true");
        cursorSvg.setAttribute(
          "class",
          "pointer-events-none absolute inset-0 z-10 size-full overflow-visible"
        );
        const cursorRect = document.createElementNS(
          "http://www.w3.org/2000/svg",
          "rect"
        );
        cursorRect.setAttribute("class", "fill-none stroke-ink");
        cursorRect.setAttribute("shape-rendering", "crispEdges");
        cursorRect.setAttribute("stroke-width", "1");
        cursorRect.setAttribute("opacity", "0");
        cursorSvg.appendChild(cursorRect);
        overlay.appendChild(cursorSvg);

        wordmarkSpan.style.position = "relative";
        wordmarkSpan.appendChild(overlay);
        cleanups.push(() => overlay.remove());

        // Pre-render the 4 colored outlined "Nexora" layers + random block grid
        const COLORS = ["#1a7f48", "#27b066", "#55c98a", "#d5e8d6"];
        let cellPx = 14;
        let cols = 1;
        let rows = 1;
        let cellColors = new Uint8Array(0);
        let cellActive = new Uint8Array(0);
        let wordOffscreen: HTMLCanvasElement[] = [];
        let wmW = 0;
        let wmH = 0;
        let wmDpr = 1;

        const rebuildWordmarkBuffers = () => {
          const r = wordmarkSpan.getBoundingClientRect();
          if (r.width < 20 || r.height < 20) return;
          wmDpr = Math.min(window.devicePixelRatio || 1, 2);
          wmW = Math.round(r.width);
          wmH = Math.round(r.height);
          mosaicCanvas.width = Math.round(wmW * wmDpr);
          mosaicCanvas.height = Math.round(wmH * wmDpr);

          const st = getComputedStyle(wordmarkSpan);
          const fontSize = parseFloat(st.fontSize) || 160;
          cellPx = Math.max(8, Math.round(fontSize * 0.085));
          cols = Math.max(1, Math.ceil(wmW / cellPx));
          rows = Math.max(1, Math.ceil(wmH / cellPx));
          const total = cols * rows;
          cellColors = new Uint8Array(total);
          cellActive = new Uint8Array(total);
          for (let i = 0; i < total; i++) {
            cellColors[i] = Math.floor(Math.random() * 4);
            cellActive[i] = Math.random() < 0.72 ? 1 : 0;
          }

          // Render 4 colored outlined copies of "Restless" onto offscreen canvases
          const fontStr = `${st.fontWeight || "500"} ${fontSize}px ${st.fontFamily || "Inter, sans-serif"}`;
          wordOffscreen = COLORS.map((col) => {
            const c = document.createElement("canvas");
            c.width = wmW;
            c.height = wmH;
            const cx = c.getContext("2d");
            if (!cx) return c;
            cx.font = fontStr;
            cx.textBaseline = "alphabetic";
            const text = "Nexora";
            const m = cx.measureText(text);
            const asc = m.actualBoundingBoxAscent || fontSize * 0.72;
            const desc = m.actualBoundingBoxDescent || fontSize * 0.04;
            const ty = (wmH - (asc + desc)) / 2 + asc;

            // Fill accent background to erase the underlying black letter inside masked cells
            cx.fillStyle =
              getComputedStyle(document.documentElement)
                .getPropertyValue("--color-accent")
                .trim() || "#fff67c";
            cx.fillRect(0, 0, wmW, wmH);

            cx.lineWidth = 2;
            cx.strokeStyle = "#141414";
            cx.fillStyle = col;
            cx.strokeText(text, 0, ty);
            cx.fillText(text, 0, ty);
            return c;
          });
        };

        const wmPointer = {
          active: false,
          x: 0,
          y: 0,
          vx: 0,
          vy: 0,
          lastX: 0,
          lastY: 0,
          lastT: 0,
          boxX: 0,
          boxY: 0,
          boxSize: 120,
        };

        const onWmMove = (e: PointerEvent) => {
          const r = wordmarkSpan.getBoundingClientRect();
          const x = e.clientX - r.left;
          const y = e.clientY - r.top;
          const now = performance.now();
          if (wmPointer.active && now > wmPointer.lastT) {
            const dtMs = Math.max(1, now - wmPointer.lastT);
            wmPointer.vx = (x - wmPointer.lastX) / dtMs;
            wmPointer.vy = (y - wmPointer.lastY) / dtMs;
          }
          wmPointer.lastX = x;
          wmPointer.lastY = y;
          wmPointer.lastT = now;
          wmPointer.x = x;
          wmPointer.y = y;
          wmPointer.active = true;

          const size = Math.round(cellPx * 9);
          const bx = Math.max(0, Math.min(r.width - size, x - size / 2));
          const by = Math.max(0, Math.min(r.height - size, y - size / 2));
          wmPointer.boxX = bx;
          wmPointer.boxY = by;
          wmPointer.boxSize = size;

          cursorRect.setAttribute("x", String(bx));
          cursorRect.setAttribute("y", String(by));
          cursorRect.setAttribute("width", String(size));
          cursorRect.setAttribute("height", String(size));
          cursorRect.setAttribute("opacity", "1");
        };

        const onWmLeave = () => {
          if (wmPointer.active) {
            // Launch a ricochet square block into the footer canvas!
            const fRect = footerCanvas.getBoundingClientRect();
            const wRect = wordmarkSpan.getBoundingClientRect();
            const offsetX = wRect.left - fRect.left;
            const offsetY = wRect.top - fRect.top;
            let vx = wmPointer.vx * 16;
            let vy = wmPointer.vy * 16;
            const speed = Math.hypot(vx, vy);
            if (speed < 4) {
              const ang = Math.random() * Math.PI * 2;
              vx = Math.cos(ang) * 7;
              vy = Math.sin(ang) * 7;
            } else if (speed > 18) {
              vx = (vx / speed) * 18;
              vy = (vy / speed) * 18;
            }
            ricochets.push({
              x: offsetX + wmPointer.boxX,
              y: offsetY + wmPointer.boxY,
              vx,
              vy,
              size: wmPointer.boxSize,
              bounces: 0,
              maxBounces: 6,
            });
          }
          wmPointer.active = false;
          cursorRect.setAttribute("opacity", "0");
        };

        wordmarkSpan.addEventListener("pointermove", onWmMove);
        wordmarkSpan.addEventListener("pointerleave", onWmLeave);
        cleanups.push(() => {
          wordmarkSpan.removeEventListener("pointermove", onWmMove);
          wordmarkSpan.removeEventListener("pointerleave", onWmLeave);
        });

        const wmRo = new ResizeObserver(rebuildWordmarkBuffers);
        wmRo.observe(wordmarkSpan);
        document.fonts.ready.then(rebuildWordmarkBuffers);
        cleanups.push(() => wmRo.disconnect());

        // Animation tick for Footer mosaic + ricochets
        let footerRaf = 0;

        const tickFooter = () => {
          // Step ricochet squares on footerCanvas
          const fRect = footerCanvas.getBoundingClientRect();
          const wRect = wordmarkSpan.getBoundingClientRect();
          if (fctx && fRect.width > 10 && fRect.height > 10) {
            const fdpr = Math.min(window.devicePixelRatio || 1, 2);
            const fw = Math.round(fRect.width * fdpr);
            const fh = Math.round(fRect.height * fdpr);
            if (footerCanvas.width !== fw || footerCanvas.height !== fh) {
              footerCanvas.width = fw;
              footerCanvas.height = fh;
            }
            fctx.save();
            fctx.setTransform(fdpr, 0, 0, fdpr, 0, 0);
            fctx.clearRect(0, 0, fRect.width, fRect.height);
            fctx.strokeStyle = "#141414";
            fctx.lineWidth = 1;

            for (let i = ricochets.length - 1; i >= 0; i--) {
              const b = ricochets[i];
              b.x += b.vx;
              b.y += b.vy;
              let bounced = false;
              if (b.x <= 1) {
                b.x = 1;
                b.vx = Math.abs(b.vx);
                bounced = true;
              } else if (b.x + b.size >= fRect.width - 1) {
                b.x = fRect.width - 1 - b.size;
                b.vx = -Math.abs(b.vx);
                bounced = true;
              }
              if (b.y <= 1) {
                b.y = 1;
                b.vy = Math.abs(b.vy);
                bounced = true;
              } else if (b.y + b.size >= fRect.height - 1) {
                b.y = fRect.height - 1 - b.size;
                b.vy = -Math.abs(b.vy);
                bounced = true;
              }
              if (bounced) b.bounces += 1;
              if (b.bounces >= b.maxBounces) {
                ricochets.splice(i, 1);
                continue;
              }
              const alpha = Math.max(0.15, 1 - b.bounces / b.maxBounces);
              fctx.globalAlpha = alpha;
              fctx.strokeRect(
                Math.round(b.x) + 0.5,
                Math.round(b.y) + 0.5,
                b.size,
                b.size
              );
            }
            fctx.restore();
          }

          // Render mosaic inside active cursor square + any ricochet squares overlapping wordmark
          const mctx = mosaicCanvas.getContext("2d");
          if (mctx && wmW > 0 && wordOffscreen.length === 4) {
            mctx.save();
            mctx.setTransform(wmDpr, 0, 0, wmDpr, 0, 0);
            mctx.clearRect(0, 0, wmW, wmH);

            const windows: Array<{ x: number; y: number; size: number }> = [];
            if (wmPointer.active) {
              windows.push({
                x: wmPointer.boxX,
                y: wmPointer.boxY,
                size: wmPointer.boxSize,
              });
            }
            const relOffX = fRect.left - wRect.left;
            const relOffY = fRect.top - wRect.top;
            for (const b of ricochets) {
              windows.push({
                x: b.x + relOffX,
                y: b.y + relOffY,
                size: b.size,
              });
            }

            for (const win of windows) {
              const c0 = Math.max(0, Math.floor(win.x / cellPx));
              const c1 = Math.min(cols - 1, Math.ceil((win.x + win.size) / cellPx));
              const r0 = Math.max(0, Math.floor(win.y / cellPx));
              const r1 = Math.min(rows - 1, Math.ceil((win.y + win.size) / cellPx));
              for (let r = r0; r <= r1; r++) {
                for (let c = c0; c <= c1; c++) {
                  const idx = r * cols + c;
                  if (!cellActive[idx]) continue;
                  const sx = c * cellPx;
                  const sy = r * cellPx;
                  const sw = Math.min(cellPx, wmW - sx);
                  const sh = Math.min(cellPx, wmH - sy);
                  if (sw <= 0 || sh <= 0) continue;
                  const layer = wordOffscreen[cellColors[idx]];
                  mctx.drawImage(layer, sx, sy, sw, sh, sx, sy, sw, sh);
                }
              }
            }
            mctx.restore();
          }

          footerRaf = requestAnimationFrame(tickFooter);
        };

        footerRaf = requestAnimationFrame(tickFooter);
        cleanups.push(() => cancelAnimationFrame(footerRaf));
      }

      // 3c. Footer Link Column Sliding 3x3 Marker
      const footerCols = Array.from(
        footerEl.querySelectorAll<HTMLElement>("nav > div > div.-my-8")
      );
      for (const col of footerCols) {
        col.style.position = "relative";
        const marker = document.createElement("span");
        marker.setAttribute("aria-hidden", "true");
        marker.className = "restless-footer-marker";
        marker.style.opacity = "0";
        col.appendChild(marker);
        cleanups.push(() => marker.remove());

        const links = Array.from(col.querySelectorAll<HTMLAnchorElement>("a"));
        let hideTimer = 0;

        for (const link of links) {
          const onEnter = () => {
            window.clearTimeout(hideTimer);
            const colRect = col.getBoundingClientRect();
            const linkRect = link.getBoundingClientRect();
            marker.style.top = `${linkRect.top - colRect.top + linkRect.height / 2 - 1.5}px`;
            marker.style.opacity = "1";
          };
          link.addEventListener("pointerenter", onEnter);
          link.addEventListener("focus", onEnter);
          cleanups.push(() => {
            link.removeEventListener("pointerenter", onEnter);
            link.removeEventListener("focus", onEnter);
          });
        }

        const onColLeave = () => {
          hideTimer = window.setTimeout(() => {
            marker.style.opacity = "0";
          }, 160);
        };
        col.addEventListener("pointerleave", onColLeave);
        cleanups.push(() => {
          window.clearTimeout(hideTimer);
          col.removeEventListener("pointerleave", onColLeave);
        });
      }
    }

    // =========================================================================
    // 4. EXACT 2-ROW PIXEL STRIPE DIVIDERS (Hero bottom, Footer top & bottom)
    // =========================================================================
    const barCanvases = Array.from(
      document.querySelectorAll<HTMLCanvasElement>(
        "div.h-26 > canvas.block.size-full"
      )
    );

    for (const canvas of barCanvases) {
      const ctx = canvas.getContext("2d");
      if (!ctx) continue;

      const isChecker = Math.random() > 0.5;
      const rows = 2;
      let animId = 0;

      const paintBar = () => {
        const rect = canvas.getBoundingClientRect();
        if (rect.width < 2 || rect.height < 2) return;
        const dpr = window.devicePixelRatio || 1;
        const cell = rect.height / rows;
        const cols = Math.ceil(rect.width / cell);
        canvas.width = Math.round(rect.width * dpr);
        canvas.height = Math.round(rect.height * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, rect.width, rect.height);
        ctx.fillStyle = getComputedStyle(canvas).color || "#141414";

        const center = (cols - 1) / 2;
        const cells: Array<{ col: number; row: number; order: number }> = [];
        for (let c = 0; c < cols; c++) {
          for (let r = 0; r < rows; r++) {
            if (!isChecker || (c + r) % 2 === 1) {
              cells.push({
                col: c,
                row: r,
                order: Math.abs(c - center) + 8 * Math.random(),
              });
            }
          }
        }
        cells.sort((a, b) => a.order - b.order);

        if (prefersReducedMotion) {
          for (const item of cells) {
            ctx.fillRect(
              item.col * cell,
              rect.height - (item.row + 1) * cell,
              cell,
              cell
            );
          }
          return;
        }

        let painted = 0;
        const perStep = 720 / Math.max(1, cells.length);
        let acc = 0;
        let last = performance.now();

        cancelAnimationFrame(animId);
        const step = (now: number) => {
          acc -= Math.min(now - last, 32);
          last = now;
          while (acc <= 0 && painted < cells.length) {
            const item = cells[painted];
            ctx.fillRect(
              item.col * cell,
              rect.height - (item.row + 1) * cell,
              cell,
              cell
            );
            painted += 1;
            acc += perStep * (0.65 + 0.7 * Math.random());
          }
          if (painted < cells.length) {
            animId = requestAnimationFrame(step);
          }
        };
        animId = requestAnimationFrame(step);
      };

      const obs = new IntersectionObserver(
        (entries) => {
          if (entries.some((e) => e.isIntersecting)) {
            paintBar();
            obs.disconnect();
          }
        },
        { threshold: 0.05 }
      );
      obs.observe(canvas);

      const ro = new ResizeObserver(paintBar);
      ro.observe(canvas);
      cleanups.push(() => {
        cancelAnimationFrame(animId);
        obs.disconnect();
        ro.disconnect();
      });
    }

    // =========================================================================
    // 5. INTERACTIVE TAB GROUPS (LoopSection & BuildSection)
    // =========================================================================
    const tabLists = Array.from(
      document.querySelectorAll<HTMLElement>(
        '[role="tablist"]:not([data-managed-tabs="true"])'
      )
    );

    for (const tabList of tabLists) {
      const tabs = Array.from(
        tabList.querySelectorAll<HTMLButtonElement>('[role="tab"]')
      );
      if (tabs.length === 0) continue;

      const section = tabList.closest("section");
      const progressBar = tabList.querySelector<HTMLElement>(
        '[data-tabs-progress="true"]'
      );
      const activeDescEl = tabList.querySelector<HTMLElement>(
        '[data-tabs-panel="true"] p'
      );

      let activeIdx = Math.max(
        0,
        tabs.findIndex((t) => t.getAttribute("aria-selected") === "true")
      );
      let hovered = false;
      let startTime = performance.now();
      let tabRaf = 0;

      const animatePanelLines = () => {
        if (!section) return;
        const hiddenLines = Array.from(
          section.querySelectorAll<HTMLElement>("[style]")
        ).filter((el) => {
          const s = el.getAttribute("style") || "";
          return (
            s.includes("opacity") &&
            el.tagName !== "CANVAS" &&
            !el.hasAttribute("data-tabs-progress")
          );
        });
        hiddenLines.forEach((el, i) => {
          el.setAttribute("data-reveal-line", "true");
          el.style.opacity = "0";
          el.style.transform = "translateY(8px)";
          window.setTimeout(() => {
            el.style.opacity = "1";
            el.style.transform = "translateY(0px)";
          }, 40 + i * 45);
        });
      };

      const selectTab = (index: number) => {
        activeIdx = index % tabs.length;
        startTime = performance.now();

        tabs.forEach((btn, i) => {
          const isActive = i === activeIdx;
          btn.setAttribute("aria-selected", isActive ? "true" : "false");
          btn.tabIndex = isActive ? 0 : -1;
          if (isActive && progressBar && progressBar.parentElement !== btn) {
            btn.appendChild(progressBar);
          }
        });

        const desc = tabs[activeIdx]?.getAttribute("data-tab-description");
        if (desc && activeDescEl) {
          activeDescEl.textContent = desc;
        }

        const panelWrapper = tabList.querySelector<HTMLElement>(
          '[data-tabs-panel="true"]'
        );
        const targetHolder = tabs[activeIdx]?.parentElement;
        if (
          panelWrapper &&
          targetHolder &&
          panelWrapper.parentElement !== targetHolder
        ) {
          targetHolder.appendChild(panelWrapper);
        }

        animatePanelLines();
      };

      tabs.forEach((btn, idx) => {
        const onClick = () => selectTab(idx);
        btn.addEventListener("click", onClick);
        cleanups.push(() => btn.removeEventListener("click", onClick));
      });

      const onEnter = () => {
        hovered = true;
      };
      const onLeave = () => {
        hovered = false;
        startTime = performance.now();
      };
      tabList.addEventListener("pointerenter", onEnter);
      tabList.addEventListener("pointerleave", onLeave);
      cleanups.push(() => {
        tabList.removeEventListener("pointerenter", onEnter);
        tabList.removeEventListener("pointerleave", onLeave);
      });

      const tickProgress = (now: number) => {
        if (!prefersReducedMotion && !hovered) {
          const elapsed = now - startTime;
          const progress = Math.min(1, elapsed / TAB_DURATION_MS);
          if (progressBar) {
            progressBar.style.transform = `scaleX(${progress})`;
          }
          if (progress >= 1) {
            selectTab((activeIdx + 1) % tabs.length);
          }
        }
        tabRaf = requestAnimationFrame(tickProgress);
      };

      selectTab(activeIdx);
      tabRaf = requestAnimationFrame(tickProgress);
      cleanups.push(() => cancelAnimationFrame(tabRaf));
    }

    // =========================================================================
    // 6. PROMPT / CLI COMMAND SWITCHER & COPY BUTTONS
    // =========================================================================
    const copyButtons = Array.from(
      document.querySelectorAll<HTMLButtonElement>(
        'button[aria-label="Copy install command"], button[aria-label="Copy setup prompt"]'
      )
    );

    for (const copyBtn of copyButtons) {
      const bar =
        copyBtn.closest<HTMLElement>(".CommandButton-module__QkHVmq__clip") ||
        copyBtn.parentElement;
      if (!bar) continue;

      const modeBtn = bar.querySelector<HTMLButtonElement>(
        'button[aria-haspopup="menu"]'
      );
      const labelSpan = modeBtn?.querySelector<HTMLElement>(
        "span.text-body-small"
      );
      const textContainer = bar.querySelector<HTMLElement>(
        'span[class*="overflow-hidden"] span.text-body-small, span[class*="overflow-hidden"] code.text-mono-small'
      );

      let modeIndex = labelSpan?.textContent?.trim() === "CLI" ? 1 : 0;

      const applyMode = (nextIdx: number) => {
        modeIndex = nextIdx % COMMAND_MODES.length;
        const mode = COMMAND_MODES[modeIndex];
        if (labelSpan) labelSpan.textContent = mode.label;
        if (textContainer) {
          textContainer.style.opacity = "0";
          window.setTimeout(() => {
            textContainer.textContent = mode.text;
            textContainer.style.opacity = "1";
          }, 90);
        }
      };

      const onModeClick = () => applyMode(modeIndex + 1);
      modeBtn?.addEventListener("click", onModeClick);
      cleanups.push(() => modeBtn?.removeEventListener("click", onModeClick));

      const onCopyClick = async () => {
        const textToCopy = modeBtn
          ? COMMAND_MODES[modeIndex].copy
          : copyBtn.textContent?.trim() || COMMAND_MODES[1].copy;
        try {
          await navigator.clipboard.writeText(textToCopy);
        } catch {
          // ignore
        }
        copyBtn.setAttribute("data-copied", "true");
        copyBtn.style.transform = "scale(1.15)";
        window.setTimeout(() => {
          copyBtn.style.transform = "";
          copyBtn.removeAttribute("data-copied");
        }, 1200);
      };
      copyBtn.addEventListener("click", onCopyClick);
      cleanups.push(() => copyBtn.removeEventListener("click", onCopyClick));
    }

    // =========================================================================
    // 7. SETUP CLI TERMINAL ANIMATION + MOBILE MENU + SCROLL REVEAL
    // =========================================================================
    const cliSection = document.querySelector<HTMLElement>(
      'section[aria-label="Nexora setup CLI animation"]'
    );
    if (cliSection) {
      const lines = Array.from(
        cliSection.querySelectorAll<HTMLElement>(":scope > div, :scope p")
      );
      const runCliAnimation = () => {
        if (prefersReducedMotion) return;
        lines.forEach((line, idx) => {
          line.style.transition = "opacity 240ms ease, transform 240ms ease";
          line.style.opacity = "0";
          line.style.transform = "translateY(4px)";
          window.setTimeout(() => {
            line.style.opacity = "1";
            line.style.transform = "translateY(0px)";
          }, 80 + idx * 65);
        });
      };

      const cliObserver = new IntersectionObserver(
        (entries) => {
          if (entries.some((e) => e.isIntersecting)) {
            runCliAnimation();
            cliObserver.disconnect();
          }
        },
        { threshold: 0.2 }
      );
      cliObserver.observe(cliSection);
      cleanups.push(() => cliObserver.disconnect());

      const demoBtn = Array.from(
        document.querySelectorAll<HTMLButtonElement>("button")
      ).find((b) => b.textContent?.includes("Replay terminal demo"));
      if (demoBtn) {
        demoBtn.addEventListener("click", runCliAnimation);
        cleanups.push(() =>
          demoBtn.removeEventListener("click", runCliAnimation)
        );
      }
    }

    const header = document.querySelector<HTMLElement>("header");
    const menuBtn = header?.querySelector<HTMLButtonElement>("button");
    if (header && menuBtn) {
      let mobileDrawer: HTMLDivElement | null = null;
      const onMenuToggle = () => {
        if (mobileDrawer) {
          mobileDrawer.remove();
          mobileDrawer = null;
          menuBtn.setAttribute("aria-expanded", "false");
          return;
        }
        menuBtn.setAttribute("aria-expanded", "true");
        const navLinks = Array.from(
          header.querySelectorAll<HTMLAnchorElement>("nav a[href]")
        ).filter((a) => a.textContent?.trim());

        mobileDrawer = document.createElement("div");
        mobileDrawer.className =
          "fixed inset-x-0 top-80 z-[120] border-b border-ink bg-accent p-24 shadow-lg xl:hidden";
        mobileDrawer.innerHTML = `<div class="flex flex-col gap-16">${navLinks
          .map(
            (a) =>
              `<a href="${a.getAttribute("href")}" class="text-label-large text-ink hover:opacity-70">${a.textContent?.trim()}</a>`
          )
          .join("")}</div>`;
        header.appendChild(mobileDrawer);
      };
      menuBtn.addEventListener("click", onMenuToggle);
      cleanups.push(() => {
        menuBtn.removeEventListener("click", onMenuToggle);
        mobileDrawer?.remove();
      });
    }

    const observed = Array.from(
      document.querySelectorAll<HTMLElement>("[data-animation-observer]")
    );
    const scrollObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const target = entry.target as HTMLElement;
          const hiddenChildren = Array.from(
            target.querySelectorAll<HTMLElement>(
              '[style*="opacity: 0"], [style*="opacity:0"]'
            )
          ).filter((el) => el.tagName !== "CANVAS");
          hiddenChildren.forEach((el, i) => {
            el.setAttribute("data-reveal-line", "true");
            window.setTimeout(() => {
              el.style.opacity = "1";
              el.style.transform = "translateY(0px)";
            }, i * 50);
          });
          scrollObserver.unobserve(target);
        }
      },
      { threshold: 0.12 }
    );
    observed.forEach((el) => scrollObserver.observe(el));
    cleanups.push(() => scrollObserver.disconnect());

    return () => {
      cleanups.forEach((fn) => fn());
    };
  }, []);

  return null;
}
