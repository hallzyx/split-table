"use client";

import { useEffect } from "react";
import { driver } from "driver.js";
import "driver.js/dist/driver.css";

/**
 * Points at the next action. Closing it keeps it closed until the viewer turns it on again.
 * It does not dim or block the page: the viewer can use everything, and the chat goes on, while it shows.
 */
export function useGuide(on: boolean, step: string, title: string, description: string, side: "right" | "bottom", onClose: () => void) {
  useEffect(() => {
    if (!on) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const guide = driver({
      animate: !still,
      smoothScroll: !still,
      overlayOpacity: 0,
      allowPageInteraction: true,
      stagePadding: 10,
      stageRadius: 28,
      popoverOffset: side === "bottom" ? 4 : 12,
      allowClose: true,
      onCloseClick: () => {
        guide.destroy();
        onClose();
      },
    });
    const timer = setTimeout(() => {
      const target = document.getElementById("next-action");
      if (!target) return;
      // Below the button only if there is room; otherwise it would land on the button next to it.
      if (side === "bottom") {
        const missing = target.getBoundingClientRect().bottom + 150 - window.innerHeight;
        if (missing > 0) window.scrollBy({ top: missing, behavior: "instant" });
      }
      guide.highlight({ element: target, popover: { title, description, side, align: "start", showButtons: ["close"] } });
      // Once the action is taken, get out of the way.
      target.addEventListener("click", () => guide.destroy(), { once: true });
    }, 350);
    return () => {
      clearTimeout(timer);
      guide.destroy();
    };
    // onClose is stable enough: a new guide is made only when the step changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [on, step, title, description, side]);
}
