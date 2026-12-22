"use client";

import { useState } from "react";
import { Cloth } from "@/components/brand/cloth";
import { Seat } from "@/components/brand/seat";
import { EXAMPLE_TEAM } from "@/lib/split";

/** You play Mia: only her cloth lifts. */
export function LiftTheCloth() {
  const [lifted, setLifted] = useState(false);
  const [message, setMessage] = useState("You are Mia. Try lifting each cloth.");

  function press(name: string) {
    if (name === "Mia") {
      setLifted(!lifted);
      setMessage(lifted ? "Covered again." : "That’s your balance. Only you can lift this cloth.");
    } else {
      setMessage(`That’s ${name}’s. Only ${name} can lift it.`);
    }
  }

  return (
    <div className="rounded-sheet bg-white p-5 sm:p-8">
      <p aria-live="polite" className="min-h-14 font-display text-xl font-bold leading-snug sm:min-h-8">
        {message}
      </p>
      <ul className="mt-5 space-y-3">
        {EXAMPLE_TEAM.map(({ name, seat }) => (
          <li key={name} data-scene>
            <button
              type="button"
              onClick={() => press(name)}
              className="flex w-full items-center gap-3 max-[360px]:gap-2 rounded-full bg-blush p-2 text-left transition-colors hover:bg-rose"
            >
              <Seat name={name} seat={seat} />
              <span className="font-semibold whitespace-nowrap">
                {name}
                {name === "Mia" && " (you)"}
              </span>
              <Cloth
                lifted={name === "Mia" && lifted}
                label="Covered balance"
                className="ml-auto w-32 max-[360px]:w-24 rounded-full *:rounded-full sm:w-48"
              >
                $1,125
              </Cloth>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
