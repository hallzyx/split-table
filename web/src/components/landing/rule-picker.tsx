"use client";

import { useState } from "react";
import { Seat, seatBg } from "@/components/brand/seat";
import { cx } from "@/lib/cx";
import {
  EQUAL_SHARES,
  EXAMPLE_PRIZE,
  EXAMPLE_TEAM,
  type EqualShare,
  money,
  splitPrize,
} from "@/lib/split";

const names: Record<EqualShare, string> = {
  30: "Mostly by vote",
  50: "Half and half",
  70: "Mostly equal",
};

export function RulePicker() {
  const [share, setShare] = useState<EqualShare>(50);
  const result = splitPrize(EXAMPLE_PRIZE, share, EXAMPLE_TEAM);
  const widest = 1200;

  return (
    <section className="wrap grid gap-12 py-20 sm:py-28 lg:grid-cols-[1fr_1.35fr] lg:gap-20">
      <div>
        <h2 className="text-title">How much should be equal?</h2>
        <p className="mt-6 text-lead text-muted">
          Tables start at half and half. If the whole team agrees, you can lean towards equal or
          towards the vote.
        </p>
        <fieldset className="mt-8 space-y-2.5">
          <legend className="sr-only">Part of the prize split equally</legend>
          {EQUAL_SHARES.map((option) => (
            <label
              key={option}
              className={cx(
                "flex min-h-16 items-center gap-4 rounded-full px-6 transition-colors duration-200",
                "has-focus-visible:outline-3 has-focus-visible:outline-offset-3 has-focus-visible:outline-table",
                share === option ? "bg-table text-white" : "bg-white hover:bg-rose",
              )}
            >
              <input
                type="radio"
                name="equal-share"
                value={option}
                checked={share === option}
                onChange={() => setShare(option)}
                className="sr-only"
              />
              <span className="font-display text-2xl font-extrabold tabular-nums">{option}%</span>
              <span className="font-semibold">{names[option]}</span>
            </label>
          ))}
        </fieldset>
      </div>

      <div className="self-center">
        <p className="font-semibold">Example: a {money(EXAMPLE_PRIZE)} prize, three people</p>
        <ul className="mt-6 space-y-7" aria-live="polite">
          {EXAMPLE_TEAM.map(({ name, seat }, i) => {
            const { equal, voted, total } = result[i];
            return (
              <li key={name} data-scene>
                <div className="flex items-center gap-3">
                  <Seat name={name} seat={seat} />
                  <span className="text-lg font-semibold">{name}</span>
                  <span className="ml-auto font-display text-4xl font-extrabold tabular-nums">
                    {money(total)}
                  </span>
                </div>
                <div className="in-bar mt-3 flex h-12 gap-1" style={{ width: `${(total / widest) * 100}%` }}>
                  <span
                    className="grid min-w-0 place-items-center rounded-l-full bg-table font-semibold tabular-nums text-white transition-[width] duration-500 ease-slide"
                    style={{ width: `${(equal / total) * 100}%` }}
                  >
                    {money(equal)}
                  </span>
                  <span
                    className={cx(
                      "grid min-w-0 flex-1 place-items-center rounded-r-full font-semibold tabular-nums",
                      seatBg[seat],
                    )}
                  >
                    {money(voted)}
                  </span>
                </div>
              </li>
            );
          })}
        </ul>
        <p className="mt-7 text-muted">
          The dark part is equal for everyone. The colored part comes from the vote. Each person
          receives both as one single amount.
        </p>
      </div>
    </section>
  );
}
