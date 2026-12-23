"use client";

/** What the visitor watches while the network works: a scene, the stage it is really in, and who can see what. */
import { useEffect, useRef, useState } from "react";
import { EnvelopeIcon } from "@/components/brand/envelope";
import { Seat } from "@/components/brand/seat";
import { Button } from "@/components/ui/button";
import { short, txUrl } from "@/lib/chain/config";
import { cx } from "@/lib/cx";
import type { ActionHandle, Live } from "../use-action";
import { WorkArt } from "./art";

/** Runs evenly for three quarters of a stage, then ever slower. It never gets to the end by itself. */
const pace = (x: number) => (x < 0.75 ? x : 1 - 0.25 * Math.exp((0.75 - x) / 0.25));

function useProgress({ work, step, since, phase }: Live) {
  const [elapsed, setElapsed] = useState(0);
  const running = phase === "running";
  useEffect(() => {
    if (!running) return;
    const tick = () => setElapsed(Date.now() - since);
    const first = setTimeout(tick, 0);
    const timer = setInterval(tick, 200);
    return () => {
      clearTimeout(first);
      clearInterval(timer);
    };
  }, [since, running]);

  const stage = work.stages[step];
  const inStage = stage ? pace(elapsed / stage.ms) : 0;
  const total = work.stages.reduce((sum, s) => sum + s.ms, 0);
  const before = work.stages.slice(0, step).reduce((sum, s) => sum + s.ms, 0);
  // Only a finished step says 100%.
  const percent = phase === "leaving" ? 100 : Math.min(99, Math.floor(((before + inStage * (stage?.ms ?? 0)) / total) * 100));
  return { elapsed, inStage, percent, seconds: Math.max(5, Math.round(total / 5000) * 5) };
}

function Panel({ live, error, onRetry, onClose }: { live: Live; error?: string; onRetry?: () => void; onClose?: () => void }) {
  const { work, step, phase, facts, queued } = live;
  const { elapsed, inStage, percent, seconds } = useProgress(live);
  const failed = phase === "failed";
  const stage = work.stages[Math.min(step, work.stages.length - 1)];
  const beat = Math.floor(elapsed / 6500) % stage.say.length;
  const line = stage.say[beat];
  const stored = facts.sealed ?? work.stored;
  const proof = facts.hash && txUrl(facts.hash);

  return (
    <div className={cx("on-dark rounded-sheet bg-table px-5 py-5 text-white sm:px-7 sm:py-6", failed && "paused")}>
      <div className="flex items-center gap-3">
        {work.who && <Seat name={work.who.name} seat={work.who.seat} />}
        <h2 className="flex-1 text-heading">{work.title}</h2>
        {!failed && (
          <p className="text-right leading-none">
            <span className="block font-display text-3xl font-extrabold tabular-nums" aria-hidden="true">{percent}%</span>
            <span className="mt-1 block text-sm text-on-table max-sm:sr-only">Usually about {seconds} seconds</span>
          </p>
        )}
      </div>

      <div className="mt-3"><WorkArt art={work.art} step={step} beat={beat} sixtieth={Math.floor(inStage * 60)} /></div>

      {failed ? (
        <div className="mt-4 rounded-card bg-white p-5 text-ink">
          <h3 className="text-heading">We stopped here</h3>
          <p role="alert" className="mt-1">{error}</p>
          <div className="mt-4 flex flex-wrap gap-3">
            <Button size="md" onClick={onRetry} autoFocus>Try again</Button>
            <Button size="md" variant="secondary" onClick={onClose}>Go back</Button>
          </div>
        </div>
      ) : (
        <>
          <div className="mt-3 min-h-20 sm:min-h-16">
            <p role="status" className="font-display text-xl font-bold sm:text-2xl">
              {queued ? "Another team is at the counter. You are next in line." : stage.title}
            </p>
            <p key={line} className="slide-in mt-1 text-on-table">{line}</p>
          </div>
          <div role="progressbar" aria-label={work.title} aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent} className="mt-3 flex gap-1.5 sm:gap-2">
            {work.stages.map((s, i) => (
              <span key={i} className="flex-1">
                <span className="block h-2 overflow-hidden rounded-full bg-table-deep">
                  <span
                    className={cx("block h-full origin-left rounded-full transition-transform duration-200 ease-linear", i < step ? "bg-rose" : "bg-cloth")}
                    style={{ transform: `scaleX(${i < step ? 1 : i === step ? inStage : 0})` }}
                  />
                </span>
                <span className={cx("mt-2 flex items-center gap-1.5 text-sm max-sm:hidden", i === step ? "font-semibold text-white" : "text-on-table")}>
                  {i < step && (
                    <svg viewBox="0 0 16 16" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m2.5 8.5 3.5 3.5 7.5-8" /></svg>
                  )}
                  {s.short}
                </span>
              </span>
            ))}
          </div>
        </>
      )}

      <dl className="mt-3 grid gap-2 sm:grid-cols-2 sm:gap-3">
        <div className={cx("rounded-card bg-table-deep px-4 py-2.5", !work.covered && "sm:col-span-2")}>
          <dt className="text-sm text-on-table">Everyone can see</dt>
          <dd className="leading-snug font-semibold">{work.open}</dd>
          <dd className="mt-1 text-sm text-on-table">
            {stored && `As stored: ${short(stored)}`}
            {stored && facts.hash && ", "}
            {facts.hash && (proof
              ? <a href={proof} target="_blank" rel="noreferrer" className="underline">see proof</a>
              : stored ? "recorded" : `Recorded as ${short(facts.hash)}`)}
            {!stored && !facts.hash && "Not written down yet"}
          </dd>
        </div>
        {work.covered && (
          <div className="gingham rounded-card p-1.5 [--check:9px]">
            <div className="flex h-full items-center gap-3 rounded-[1.375rem] bg-white px-3 py-1.5 text-ink">
              <EnvelopeIcon className="w-12 shrink-0" owner={work.who} />
              <div>
                <dt className="text-sm text-muted">{work.covered.reader}</dt>
                <dd className="leading-snug font-semibold">{work.covered.what}</dd>
              </div>
            </div>
          </div>
        )}
      </dl>
    </div>
  );
}

/**
 * Holds one task. While a step runs, its scene takes the task's place; the task stays mounted, so nothing the visitor
 * chose is lost if it fails. When the step is done the scene is cut in two and slides apart, over the next task.
 */
export function WorkArea({ action, children }: { action: ActionHandle; children: React.ReactNode }) {
  const { live, close } = action;
  const area = useRef<HTMLDivElement>(null);
  const scene = useRef<HTMLElement>(null);
  const covering = !!live && live.phase !== "leaving";
  const leaving = live?.phase === "leaving";
  const id = live?.id;

  useEffect(() => {
    if (!covering) return;
    const node = scene.current;
    node?.focus({ preventScroll: true });
    // All of the scene, with as little scrolling as possible.
    if (node) node.scrollIntoView({ block: node.offsetHeight > window.innerHeight - 32 ? "start" : "nearest" });
  }, [covering, id]);

  useEffect(() => {
    if (!leaving) return;
    area.current?.querySelector<HTMLElement>("h1")?.focus({ preventScroll: true });
    if (area.current && area.current.getBoundingClientRect().top < 0) area.current.scrollIntoView({ block: "start" });
    const timer = setTimeout(close, 900);
    return () => clearTimeout(timer);
  }, [leaving, id, close]);

  const goBack = () => {
    close();
    requestAnimationFrame(() => document.getElementById("next-action")?.focus());
  };

  return (
    <div ref={area} className="relative scroll-mt-4">
      <div hidden={covering}>{children}</div>
      {covering && (
        <section
          ref={scene}
          key={id}
          tabIndex={-1}
          aria-label={live.work.title}
          className="scroll-my-4 outline-none"
          onKeyDown={(e) => live.phase === "failed" && e.key === "Escape" && goBack()}
        >
          <div className="scene-in"><Panel live={live} error={action.error} onRetry={action.retry} onClose={goBack} /></div>
        </section>
      )}
      {leaving && (
        <div className="pointer-events-none absolute inset-x-0 top-0 z-10 overflow-hidden" aria-hidden="true">
          <div className="curtain-left"><Panel live={live} /></div>
          <div className="curtain-right absolute inset-0"><Panel live={live} /></div>
        </div>
      )}
    </div>
  );
}
