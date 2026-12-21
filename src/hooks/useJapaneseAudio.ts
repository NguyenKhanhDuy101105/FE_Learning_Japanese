"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { buildTtsAudioUrl } from "@/services/tts.service";
import { getVoiceMuted, speakJapaneseText } from "@/utils/speech";

let sharedAudio: HTMLAudioElement | null = null;
let activeObjectUrl: string | null = null;

function getSharedAudio(): HTMLAudioElement | null {
  if (typeof window === "undefined") return null;
  if (!sharedAudio) {
    sharedAudio = new Audio();
    sharedAudio.preload = "auto";
  }
  return sharedAudio;
}

function cleanupObjectUrl() {
  if (activeObjectUrl && typeof URL !== "undefined") {
    URL.revokeObjectURL(activeObjectUrl);
    activeObjectUrl = null;
  }
}

export function useJapaneseAudio() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const stop = useCallback(() => {
    abortRef.current?.abort();
    abortRef.current = null;

    const audio = getSharedAudio();
    if (audio) {
      audio.pause();
      audio.currentTime = 0;
    }
    cleanupObjectUrl();

    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    setIsPlaying(false);
  }, []);

  const play = useCallback(
    async (
      text: string,
      options?: {
        rate?: number;
        voice?: string;
        allowFallbackSpeech?: boolean;
      },
    ) => {
      const clean = text.trim();
      if (!clean) return;

      const isPreview = Boolean(options?.voice);
      if (getVoiceMuted() && !isPreview) return;

      stop();
      setError(null);
      setIsPlaying(true);

      const controller = new AbortController();
      abortRef.current = controller;

      try {
        const url = buildTtsAudioUrl({
          text: clean,
          voice: options?.voice,
          rate: options?.rate,
        });

        const res = await fetch(url, { signal: controller.signal });
        if (!res.ok) {
          throw new Error(`HTTP ${res.status}`);
        }

        const blob = await res.blob();
        const objectUrl = URL.createObjectURL(blob);
        cleanupObjectUrl();
        activeObjectUrl = objectUrl;

        const audio = getSharedAudio();
        if (!audio) throw new Error("No audio element");

        audio.src = objectUrl;
        audio.onended = () => {
          cleanupObjectUrl();
          setIsPlaying(false);
        };
        audio.onerror = () => {
          cleanupObjectUrl();
          setIsPlaying(false);
        };

        await audio.play();
      } catch (err) {
        if ((err as Error)?.name === "AbortError") {
          setIsPlaying(false);
          return;
        }

        cleanupObjectUrl();
        setError("Không tải được audio từ máy chủ.");

        if (options?.allowFallbackSpeech) {
          speakJapaneseText(clean, {
            rate: options?.rate,
            previewVoiceURI: options?.voice,
            onEnd: () => setIsPlaying(false),
          });
        } else {
          setIsPlaying(false);
        }
      }
    },
    [stop],
  );

  useEffect(() => () => stop(), [stop]);

  return { play, stop, isPlaying, error };
}
