"use client";

import { useEffect, useRef, useState } from "react";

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

  if (prevInitialSeconds !== safeInitial) {
    setPrevInitialSeconds(safeInitial);
    setSecondsLeft(safeInitial);
    setExpired(false);
  }

  useEffect(() => {
    expireRef.current = onExpire;
  }, [onExpire]);

  useEffect(() => {
    if (paused || expired) return;

    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [paused, expired]);

  useEffect(() => {
    if (paused || expired || safeInitial <= 0 || secondsLeft > 0) return;
    setExpired(true);
    expireRef.current?.();
  }, [paused, expired, safeInitial, secondsLeft]);

  return { secondsLeft, setSecondsLeft };
}
