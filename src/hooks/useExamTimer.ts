"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export function useExamTimer(
  initialSeconds: number,
  onExpire?: () => void,
  paused = false,
) {
  const safeInitial = Math.max(0, initialSeconds);
  const [secondsLeft, setSecondsLeft] = useState(safeInitial);
  const [prevInitialSeconds, setPrevInitialSeconds] = useState(safeInitial);
  const [expired, setExpired] = useState(false);

  const expireRef = useRef(onExpire);
  const firedForInitialRef = useRef<number | null>(null);

  if (prevInitialSeconds !== safeInitial) {
    setPrevInitialSeconds(safeInitial);
    setSecondsLeft(safeInitial);
    setExpired(false);
  }

  useEffect(() => {
    expireRef.current = onExpire;
  }, [onExpire]);

  const triggerExpire = useCallback(() => {
    if (safeInitial <= 0 || firedForInitialRef.current === safeInitial) return;
    firedForInitialRef.current = safeInitial;
    setExpired(true);
    expireRef.current?.();
  }, [safeInitial]);

  useEffect(() => {
    if (paused || expired || safeInitial <= 0) return;

    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          queueMicrotask(triggerExpire);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [paused, expired, safeInitial, triggerExpire]);

  return { secondsLeft, setSecondsLeft };
}
