"use client";

import { useEffect } from "react";
import { driver } from "driver.js";
import "driver.js/dist/driver.css";

/** Points at the next action. Closing it keeps it closed until the viewer turns it on again. */
export function useGuide(on: boolean, step: string, title: string, description: string, onClose: () => void) {
  useEffect(() => {
    if (!on) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const guide = driver({
      animate: !still,
      smoothScroll: !still,
      overlayOpacity: 0.45,
      stagePadding: 6,
      stageRadius: 28,
      allowClose: true,
      onCloseClick: () => {
        guide.destroy();
        onClose();
      },
    });
    const timer = setTimeout(() => {
      const target = document.getElementById("next-action");
      if (!target) return;
      guide.highlight({ element: target, popover: { title, description, showButtons: ["close"] } });
      // Once the action is taken, get out of the way.
      target.addEventListener("click", () => guide.destroy(), { once: true });
    }, 350);
    return () => {
      clearTimeout(timer);
      guide.destroy();
    };
    // onClose is stable enough: a new guide is made only when the step changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [on, step, title, description]);
}
