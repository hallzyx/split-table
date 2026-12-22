"use client";

import { useEffect, useState } from "react";

let seen = false;

const half = "absolute top-1/2 h-36 w-auto -translate-y-1/2 fill-rose sm:h-48";

/**
 * Arrival: the room is one closed table. It is cut, and the two halves of the screen slide apart
 * the same way. CSS only, never catches a click, and plays once per visit.
 */
export function Entrance() {
  const [show] = useState(() => !seen);
  useEffect(() => {
    seen = true;
  }, []);

  if (!show) return null;
  return (
    <div className="entrance pointer-events-none fixed inset-0 z-50 overflow-hidden" aria-hidden="true">
      <div className="entrance-left absolute inset-y-0 left-0 w-[calc(50%+1px)] bg-table">
        <svg viewBox="11 -1.5 21 67" className={`${half} right-px`}>
          <path className="entrance-cut [--from:7px]" d="M30.5 6.5v37a18.5 18.5 0 0 1 0-37Z" />
        </svg>
      </div>
      <div className="entrance-right absolute inset-y-0 right-0 w-1/2 bg-table">
        <svg viewBox="32 -1.5 21 67" className={`${half} left-0`}>
          <path className="entrance-cut [--from:-7px]" d="M33.5 20.5v37a18.5 18.5 0 0 0 0-37Z" />
        </svg>
      </div>
    </div>
  );
}
