"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { jlptService } from "@/services/jlpt.service";
import type { DraftAnswerItem } from "@/types/jlpt.types";

export function useAutoSaveAnswers(
  attemptId: number | null,
  answers: Record<number, number | null>,
  debounceMs = 1500,
) {
  const [savedAt, setSavedAt] = useState<string>("");
  const [saving, setSaving] = useState(false);
  const dirtyRef = useRef(false);
  const timerRef = useRef<number | null>(null);

  const flushSave = useCallback(async () => {
    if (!attemptId) return;
    const payload: DraftAnswerItem[] = Object.entries(answers).map(
      ([questionId, selectedIndex]) => ({
        questionId: Number(questionId),
        selectedIndex,
      }),
    );

    setSaving(true);
    try {
      await jlptService.saveAnswers(attemptId, payload);
      const now = new Date();
      const formatted = `${String(now.getHours()).padStart(2, "0")}:${String(
        now.getMinutes(),
      ).padStart(2, "0")}`;
      setSavedAt(formatted);
      dirtyRef.current = false;
    } catch {
    } finally {
      setSaving(false);
    }
  }, [attemptId, answers]);

  useEffect(() => {
    if (!attemptId) return;
    dirtyRef.current = true;

    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }
    timerRef.current = window.setTimeout(() => {
      void flushSave();
    }, debounceMs);

    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, [attemptId, answers, debounceMs, flushSave]);

  return { savedAt, saving, flushSave };
}
