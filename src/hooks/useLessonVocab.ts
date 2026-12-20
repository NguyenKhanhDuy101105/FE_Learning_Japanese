"use client";

import { useState, useCallback, useRef, useEffect } from "react";
import { VocabItem } from "@/types/vocab.types";

export function useLessonVocab(items: VocabItem[]) {
  const [showKanji, setShowKanji] = useState(true);
  const [speed, setSpeed] = useState(1.0);
  const [autoPlay, setAutoPlay] = useState(false);
  const [isPlayingAll, setIsPlayingAll] = useState(false);
  const [activeWordId, setActiveWordId] = useState<number | null>(null);

  const stopRef = useRef(false);

  const speakWord = useCallback(
    (item: VocabItem, onDone?: () => void) => {
      if (typeof window === "undefined" || !("speechSynthesis" in window)) {
        onDone?.();
        return;
      }

      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(item.hiragana);
      utter.lang = "ja-JP";
      utter.rate = speed;

      setActiveWordId(item.id);
      utter.onend = () => {
        onDone?.();
      };
      utter.onerror = () => {
        onDone?.();
      };

      window.speechSynthesis.speak(utter);
    },
    [speed],
  );

  const stopAudio = useCallback(() => {
    stopRef.current = true;
    setIsPlayingAll(false);
    setActiveWordId(null);
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
  }, []);

  const playAll = useCallback(() => {
    if (isPlayingAll) {
      stopAudio();
      return;
    }
    if (items.length === 0) return;

    stopRef.current = false;
    setIsPlayingAll(true);

    let idx = 0;
    const next = () => {
      if (stopRef.current || idx >= items.length) {
        setIsPlayingAll(false);
        setActiveWordId(null);
        return;
      }
      const current = items[idx];
      idx++;
      speakWord(current, () => {
        setTimeout(next, autoPlay ? 350 : 600);
      });
    };
    next();
  }, [isPlayingAll, items, speakWord, stopAudio, autoPlay]);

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
