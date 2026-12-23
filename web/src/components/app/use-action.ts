"use client";

import { useCallback, useRef, useState } from "react";
import type { Work } from "./working/works";

/** Reports something that really happened, such as "vote:sent" with its transaction hash. */
export type Mark = (name: string, data?: Record<string, string>) => void;
type Job = (mark: Mark) => Promise<void>;

/** One step while the network works on it. `step` is how many of the work's stages have really finished. */
export type Live = {
  id: number;
  /** The screen it was started from. */
  moment: string;
  work: Work;
  step: number;
  /** When the current stage began. */
  since: number;
  /** Public things learned on the way: the latest transaction hash, a sealed value. */
  facts: Record<string, string>;
  /** Someone else's step is being processed first. */
  queued: boolean;
  phase: "running" | "leaving" | "failed";
};

function advance(live: Live, name: string, data?: Record<string, string>): Live {
  if (name === "queued") return { ...live, queued: true };
  if (name === "turn") return { ...live, queued: false };
  const index = live.work.stages.findIndex((stage, i) => i >= live.step && stage.until === name);
  if (index < 0) return live;
  return { ...live, step: index + 1, since: Date.now(), facts: { ...live.facts, ...data } };
}

/**
 * Runs one step at a time, saying what is happening and what went wrong. `moment` names the screen the visitor is on:
 * if a step fails to answer but the network shows it did go through, the screen moves on and the failure is forgotten.
 */
export function useAction(moment: string) {
  const [live, setLive] = useState<Live>();
  const [error, setError] = useState<{ text: string; moment: string }>();
  const last = useRef<{ work: Work; job: Job }>(undefined);
  const count = useRef(0);

  const run = useCallback(async (work: Work, job: Job) => {
    const id = ++count.current;
    const change = (next: (live: Live) => Live) => setLive((now) => (now?.id === id ? next(now) : now));
    last.current = { work, job };
    const fail = (text: string) => setError({ text, moment });
    setLive({ id, moment, work, step: 0, since: Date.now(), facts: {}, queued: false, phase: "running" });
    setError(undefined);
    try {
      await job((name, data) => change((now) => advance(now, name, data)));
      change((now) => ({ ...now, step: work.stages.length, phase: "leaving" }));
    } catch (e) {
      console.error(e);
      const text = e instanceof Error ? e.message : "";
      if (/reject|denied/i.test(text)) fail("You cancelled in your wallet. Press the button again when ready.");
      else if (e instanceof Error && e.name === "StepError") fail(e.message);
      else fail("That step did not go through. Check your connection and try again.");
      change((now) => ({ ...now, phase: "failed" }));
    }
  }, [moment]);

  const retry = useCallback(() => {
    if (last.current) void run(last.current.work, last.current.job);
  }, [run]);
  const close = useCallback(() => setLive(undefined), []);

  const outdated = live?.phase === "failed" && live.moment !== moment;
  return {
    live: outdated ? undefined : live,
    busy: live?.phase === "running" ? live.work.title : undefined,
    error: error?.moment === moment ? error.text : undefined,
    run,
    retry,
    /** Puts the waiting scene away. An error stays next to the button. */
    close,
    clear: useCallback(() => {
      setLive(undefined);
      setError(undefined);
    }, []),
  };
}

export type ActionHandle = ReturnType<typeof useAction>;

/** An error whose message is already written for people. */
export class StepError extends Error {
  name = "StepError";
}

const NDJSON = "application/x-ndjson";
const LOST = "The connection dropped before we heard back. Wait a moment, then try again.";

/** Calls the app. With `mark`, the server also says what has happened so far, one line at a time. */
export async function api<T>(path: "/api/demo" | "/api/try", body: Record<string, unknown>, mark?: Mark): Promise<T> {
  const response = await fetch(path, {
    method: "POST",
    body: JSON.stringify(body),
    headers: mark && { accept: NDJSON },
  });
  if (mark && response.body && response.headers.get("content-type")?.includes(NDJSON)) {
    const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();
    let rest = "";
    for (;;) {
      const { done, value } = await reader.read();
      if (done) throw new StepError(LOST);
      const lines = (rest + value).split("\n");
      rest = lines.pop() ?? "";
      for (const line of lines) {
        const message = JSON.parse(line);
        if (message.step) mark(message.step, message.data);
        else if (message.error) throw new StepError(message.error);
        else return message.result as T;
      }
    }
  }
  const json = await response.json().catch(() => ({}));
  if (!response.ok) throw new StepError(json.error ?? "That step did not go through. Try again.");
  return json as T;
}
