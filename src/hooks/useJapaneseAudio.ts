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
  const settleCurrentRef = useRef<(() => void) | null>(null);

  const stop = useCallback(() => {
    abortRef.current?.abort();
    abortRef.current = null;

    const audio = getSharedAudio();
    if (audio) {
      audio.onended = null;
      audio.onerror = null;
      audio.pause();
      audio.currentTime = 0;
    }
    cleanupObjectUrl();

    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }

    const settle = settleCurrentRef.current;
    settleCurrentRef.current = null;
    setIsPlaying(false);
    settle?.();
  }, []);

  const play = useCallback(
    async (
      text: string,
      options?: {
        rate?: number;
        voice?: string;
        allowFallbackSpeech?: boolean;
      },
    ): Promise<void> => {
      const clean = text.trim();
      if (!clean) return;

      const isPreview = Boolean(options?.voice);
      if (getVoiceMuted() && !isPreview) return;

      stop();
      setError(null);
      setIsPlaying(true);

      const controller = new AbortController();
      abortRef.current = controller;

      return new Promise<void>((resolve) => {
        let finished = false;
        const finish = () => {
          if (finished) return;
          finished = true;
          if (settleCurrentRef.current === finish) {
            settleCurrentRef.current = null;
          }
          cleanupObjectUrl();
          setIsPlaying(false);
          resolve();
        };

        settleCurrentRef.current = finish;

        const run = async () => {
          try {
            const url = buildTtsAudioUrl({
              text: clean,
              voice: options?.voice,
              rate: options?.rate,
            });

            const res = await fetch(url, {
              signal: controller.signal,
              cache: "no-store",
            });
            if (!res.ok) {
              throw new Error(`HTTP ${res.status}`);
            }

            const blob = await res.blob();
            if (controller.signal.aborted) {
              finish();
              return;
            }

            const objectUrl = URL.createObjectURL(blob);
            cleanupObjectUrl();
            activeObjectUrl = objectUrl;

            const audio = getSharedAudio();
            if (!audio) {
              throw new Error("No audio element");
            }

            audio.onended = finish;
            audio.onerror = finish;
            audio.src = objectUrl;

            await audio.play();
          } catch (err) {
            if (
              (err as Error)?.name === "AbortError" ||
              controller.signal.aborted
            ) {
              finish();
              return;
            }

            cleanupObjectUrl();
            setError("Không tải được audio từ máy chủ.");

            if (options?.allowFallbackSpeech) {
              speakJapaneseText(clean, {
                rate: options?.rate,
                previewVoiceURI: options?.voice,
                onEnd: finish,
                onError: finish,
              });
            } else {
              finish();
            }
          }
        };

        void run();
      });
    },
    [stop],
  );

  useEffect(() => () => stop(), [stop]);

  return { play, stop, isPlaying, error };
}
