import { useEffect, useRef, useState } from "react";

export type ActionPhase = "idle" | "working" | "done" | "error";

export function useActionPhase(resetMs = 1800) {
  const [phase, setPhase] = useState<ActionPhase>("idle");
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  const start = () => {
    clearTimeout(timer.current);
    setPhase("working");
  };

  const finish = (next: "done" | "error") => {
    setPhase(next);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setPhase("idle"), resetMs);
  };

  return { phase, start, finish };
}
