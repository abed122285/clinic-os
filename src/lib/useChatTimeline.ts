"use client";

import { useCallback, useEffect, useState } from "react";

export type ChatEvent =
  | { t: number; k: "msg"; side: "in" | "out"; text: string }
  | { t: number; k: "typing" }
  | { t: number; k: "quick"; options: string[] }
  | { t: number; k: "select"; index: number }
  | { t: number; k: "confirm"; text: string };

export function useChatTimeline(
  events: ChatEvent[],
  opts: { loop?: boolean; hold?: number; autoStart?: boolean; initialTick?: number } = {}
) {
  const { loop = false, hold = 3200, autoStart = true, initialTick = 0 } = opts;
  const total = events.length;
  const [started, setStarted] = useState(autoStart);
  const [tick, setTick] = useState(initialTick);

  const start = useCallback(() => setStarted(true), []);
  const reset = useCallback(() => {
    setTick(0);
    setStarted(true);
  }, []);

  useEffect(() => {
    if (!started || total === 0) return;
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      const skipId = window.setTimeout(() => setTick(total), 0);
      return () => window.clearTimeout(skipId);
    }
    if (tick >= total) {
      if (!loop) return;
      const holdId = setTimeout(() => setTick(0), hold);
      return () => clearTimeout(holdId);
    }
    const delay =
      tick === 0 ? Math.max(events[0].t, 300) : events[tick].t - events[tick - 1].t;
    const stepId = setTimeout(() => setTick((v) => v + 1), delay);
    return () => clearTimeout(stepId);
  }, [started, tick, total, loop, hold, events]);

  return { started, start, reset, tick };
}

export function deriveChatState(events: ChatEvent[], tick: number) {
  const messages = events
    .slice(0, tick)
    .filter((e): e is Extract<ChatEvent, { k: "msg" }> => e.k === "msg")
    .map((e, i) => ({
      ...e,
      time: ["10:31", "10:31", "10:32", "10:32", "10:33", "10:33"][i % 6],
    }));

  const applied = events.slice(0, tick);
  const last = applied[applied.length - 1];
  const typing = last?.k === "typing";

  let quickIndex = -1;
  let selectedIndex: number | null = null;
  let confirmText: string | null = null;
  applied.forEach((e, i) => {
    if (e.k === "quick") {
      quickIndex = i;
      selectedIndex = null;
    } else if (e.k === "select") {
      selectedIndex = e.index;
    } else if (e.k === "confirm") {
      confirmText = e.text;
    }
  });
  const quick =
    quickIndex >= 0 && !applied.slice(quickIndex + 1).some((e) => e.k === "msg")
      ? (events[quickIndex] as Extract<ChatEvent, { k: "quick" }>).options
      : null;

  return { messages, typing, quick, selectedIndex, confirmText };
}
