"use client";

import { useEffect, useState } from "react";

const HEX = "0123456789abcdef";
const start = "7f3a9c1e5b82d6040ae9c47b".repeat(3);

/** A value being scrambled. Decorative: say in words what is being covered. */
export function useCipher(length: number, running = true) {
  const [text, setText] = useState(start.slice(0, length));
  useEffect(() => {
    if (!running || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = setInterval(
      () => setText(Array.from({ length }, () => HEX[Math.floor(Math.random() * 16)]).join("")),
      110,
    );
    return () => clearInterval(timer);
  }, [length, running]);
  return text;
}

/** For SVG and HTML alike: only the changing characters. */
export function Cipher({ length, running }: { length: number; running?: boolean }) {
  return useCipher(length, running);
}
