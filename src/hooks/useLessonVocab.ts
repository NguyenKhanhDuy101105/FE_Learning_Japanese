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
  const itemsRef = useRef(items);

  useEffect(() => {
    itemsRef.current = items;
  }, [items]);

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
      setIsPlayingAll(false);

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

    const list = itemsRef.current;
    if (list.length === 0) return;

    const currentSession = ++sessionRef.current;
    stopRef.current = false;
    clearDelayTimer();
    setIsPlayingAll(true);

    let idx = 0;

    const next = async () => {
      if (
        stopRef.current ||
        sessionRef.current !== currentSession ||
        idx >= list.length
      ) {
        if (sessionRef.current === currentSession) {
          setIsPlayingAll(false);
          setActiveWordId(null);
        }
        return;
      }

      const current = list[idx++];
      const text = (current.hiragana || current.kanji || "").trim();

      if (text) {
        setActiveWordId(current.id);
        await play(text, {
          rate: speed,
          allowFallbackSpeech: true,
        });
      }

      if (stopRef.current || sessionRef.current !== currentSession) {
        if (sessionRef.current === currentSession) {
          setIsPlayingAll(false);
          setActiveWordId(null);
        }
        return;
      }

      delayTimerRef.current = setTimeout(
        () => {
          void next();
        },
        autoPlay ? 350 : 600,
      );
    };

    void next();
  }, [autoPlay, clearDelayTimer, isPlayingAll, play, speed, stopAudio]);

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
