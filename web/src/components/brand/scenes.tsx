"use client";

import { useEffect } from "react";

/**
 * Plays the `in-*` animations in globals.css as each `data-scene` element scrolls into view, once.
 *
 * Nothing is hidden in the HTML. A scene is only held at its first frame after the observer has
 * reported that it is still below the screen, so without JavaScript, or if the observer never
 * answers, the page is simply complete and still.
 */
export function Scenes() {
  useEffect(() => {
    if (!("IntersectionObserver" in window)) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const observer = new IntersectionObserver(
      (entries) => {
        let order = 0;
        for (const { target, isIntersecting, boundingClientRect } of entries) {
          const scene = target as HTMLElement;
          if (scene.dataset.motion !== "wait") {
            // First report. Leave alone anything the visitor can already see or has passed.
            if (!isIntersecting && boundingClientRect.top >= window.innerHeight) scene.dataset.motion = "wait";
            else observer.unobserve(scene);
          } else if (isIntersecting || boundingClientRect.bottom < 0) {
            // Scenes that arrive together take turns.
            scene.style.setProperty("--order", String(Math.min(order++, 14)));
            scene.dataset.motion = "play";
            observer.unobserve(scene);
          }
        }
      },
      { rootMargin: "0px 0px -20% 0px" },
    );

    const scenes = document.querySelectorAll<HTMLElement>("[data-scene]");
    scenes.forEach((scene) => observer.observe(scene));
    return () => {
      observer.disconnect();
      scenes.forEach((scene) => delete scene.dataset.motion);
    };
  }, []);

  return null;
}
