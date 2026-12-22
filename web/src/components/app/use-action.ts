"use client";

import { useCallback, useState } from "react";

/** Runs one step at a time, saying what is happening and what went wrong. */
export function useAction() {
  const [busy, setBusy] = useState<string>();
  const [error, setError] = useState<string>();

  const run = useCallback(async (label: string, job: () => Promise<void>) => {
    setBusy(label);
    setError(undefined);
    try {
      await job();
    } catch (e) {
      console.error(e);
      const text = e instanceof Error ? e.message : "";
      if (/reject|denied/i.test(text)) setError("You cancelled in your wallet. Press the button again when ready.");
      else if (e instanceof Error && e.name === "StepError") setError(e.message);
      else setError("That step did not go through. Check your connection and try again.");
    } finally {
      setBusy(undefined);
    }
  }, []);

  return { busy, error, run, clearError: () => setError(undefined) };
}

/** An error whose message is already written for people. */
export class StepError extends Error {
  name = "StepError";
}

export async function api<T>(path: "/api/demo" | "/api/try", body: Record<string, unknown>): Promise<T> {
  const response = await fetch(path, { method: "POST", body: JSON.stringify(body) });
  const json = await response.json().catch(() => ({}));
  if (!response.ok) throw new StepError(json.error ?? "That step did not go through. Try again.");
  return json as T;
}
