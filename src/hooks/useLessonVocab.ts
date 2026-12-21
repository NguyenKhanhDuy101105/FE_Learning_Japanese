"use client";

import { useState, useCallback, useRef, useEffect } from "react";
import type { VocabItem } from "@/types/vocab.types";
import { useJapaneseAudio } from "@/hooks/useJapaneseAudio";

export function useLessonVocab(items: VocabItem[]) {
  const { play, stop } = useJapaneseAudio();

  const [showKanji, setShowKanji] = useState(true);
  const [speed, setSpeed] = useState(1.0);
  const [autoPlay, setAutoPlay] = useState(false);
  const [isPlayingAll, setIsPlayingAll] = useState(false);
  const [activeWordId, setActiveWordId] = useState<number | null>(null);

  const stopRef = useRef(false);
  const sessionRef = useRef(0);
  const delayTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearDelayTimer = useCallback(() => {
    if (delayTimerRef.current) {
      clearTimeout(delayTimerRef.current);
      delayTimerRef.current = null;
    }
  }, []);

  const stopAudio = useCallback(() => {
    sessionRef.current += 1;
    stopRef.current = true;
    clearDelayTimer();
    setIsPlayingAll(false);
    setActiveWordId(null);
    stop();
  }, [clearDelayTimer, stop]);

  const speakWord = useCallback(
    async (item: VocabItem, onDone?: () => void) => {
      const currentSession = ++sessionRef.current;
      stopRef.current = false;
      clearDelayTimer();

      const text = (item.hiragana || item.kanji || "").trim();
      if (!text) {
        if (sessionRef.current === currentSession) {
          setActiveWordId(null);
        }
        onDone?.();
        return;
      }

      setActiveWordId(item.id);

      await play(text, {
        rate: speed,
        allowFallbackSpeech: true,
      });

      if (sessionRef.current === currentSession && !stopRef.current) {
        setActiveWordId(null);
      }

      onDone?.();
    },
    [clearDelayTimer, play, speed],
  );

  const playAll = useCallback(() => {
    if (isPlayingAll) {
      stopAudio();
      return;
    }
    if (items.length === 0) return;

    const currentSession = ++sessionRef.current;
    stopRef.current = false;
    clearDelayTimer();
    setIsPlayingAll(true);

    let idx = 0;

    const next = () => {
      if (
        stopRef.current ||
        sessionRef.current !== currentSession ||
        idx >= items.length
      ) {
        if (sessionRef.current === currentSession) {
          setIsPlayingAll(false);
          setActiveWordId(null);
        }
        return;
      }

      const current = items[idx];
      idx++;

      void speakWord(current, () => {
        if (stopRef.current || sessionRef.current !== currentSession) return;
        delayTimerRef.current = setTimeout(next, autoPlay ? 350 : 600);
      });
    };

    next();
  }, [autoPlay, clearDelayTimer, isPlayingAll, items, speakWord, stopAudio]);

  useEffect(() => {
    return () => {
      stopAudio();
    };
  }, [stopAudio]);

  return {
    showKanji,
    setShowKanji,
    speed,
    setSpeed,
    autoPlay,
    setAutoPlay,
    isPlayingAll,
    activeWordId,
    speakWord,
    playAll,
    stopAudio,
  };
}
