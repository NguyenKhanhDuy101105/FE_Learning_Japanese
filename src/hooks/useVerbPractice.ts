"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import * as wanakana from "wanakana";
import {
  DisplayMode,
  QuizResultStatus,
  VerbFormKey,
  VerbQuestion,
} from "@/types/verb.types";
import { fetchPracticeVerbs } from "@/services/verb.service";

export function useVerbPractice() {
  const [sourceForm, setSourceForm] = useState("masu");
  const [targetForm, setTargetForm] = useState<VerbFormKey>("nai");
  const [group, setGroup] = useState("all");
  const [level, setLevel] = useState("all");
  const [displayMode, setDisplayMode] = useState<DisplayMode>("kanji-furigana");
  const [showRules, setShowRules] = useState(true);

  const [questions, setQuestions] = useState<VerbQuestion[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [history, setHistory] = useState<("correct" | "wrong" | null)[]>([]);
  const [answer, setAnswer] = useState("");
  const [result, setResult] = useState<QuizResultStatus>("idle");
  const [streak, setStreak] = useState(0);
  const [isLoading, setIsLoading] = useState(false);

  const inputRef = useRef<HTMLInputElement>(null);

  const handleAnswerChange = (rawValue: string) => {
    const converted = wanakana.toHiragana(rawValue, { IMEMode: true });
    setAnswer(converted);
  };

  const loadQuestions = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await fetchPracticeVerbs({
        sourceForm,
        targetForm,
        group,
        level,
        limit: 10,
      });
      setQuestions(data);
      setHistory(Array(data.length).fill(null));
      setCurrentIndex(0);
      setResult("idle");
      setAnswer("");
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  }, [sourceForm, targetForm, group, level]);

  useEffect(() => {
    loadQuestions();
  }, [loadQuestions]);

  useEffect(() => {
    if (!isLoading && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isLoading, currentIndex]);

  const currentVerb = questions[currentIndex] ?? null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentVerb) return;

    if (result !== "idle") {
      if (currentIndex + 1 < questions.length) {
        setCurrentIndex((prev) => prev + 1);
        setResult("idle");
        setAnswer("");
      } else {
        loadQuestions();
      }
      return;
    }

    const rawTrimmed = answer.trim();
    const normalizedInput = wanakana.toHiragana(rawTrimmed);

    const isCorrect = currentVerb.expectedAnswers.some(
      (expected) => expected === rawTrimmed || expected === normalizedInput,
    );

    setHistory((prev) => {
      const next = [...prev];
      next[currentIndex] = isCorrect ? "correct" : "wrong";
      return next;
    });

    if (isCorrect) {
      setResult("correct");
      setStreak((s) => s + 1);
    } else {
      setResult("wrong");
      setStreak(0);
    }
  };

  return {
    sourceForm,
    setSourceForm,
    targetForm,
    setTargetForm,
    group,
    setGroup,
    level,
    setLevel,
    displayMode,
    setDisplayMode,
    showRules,
    setShowRules,
    questions,
    currentIndex,
    history,
    currentVerb,
    answer,
    setAnswer: handleAnswerChange,
    result,
    streak,
    isLoading,
    inputRef,
    handleSubmit,
  };
}
