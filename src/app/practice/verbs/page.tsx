"use client";

import { useCallback, useEffect, useState } from "react";
import { Flame } from "lucide-react";
import { useVerbPractice } from "@/hooks/useVerbPractice";
import { FormSelectorGrid } from "@/features/verb-conjugation/FormSelectorGrid";
import { PracticeFilterBar } from "@/features/verb-conjugation/PracticeFilterBar";
import {
  ConjugationQuizCard,
  JapaneseInputMode,
} from "@/features/verb-conjugation/ConjugationQuizCard";
import { ConjugationRulesPanel } from "@/features/verb-conjugation/ConjugationRulesPanel";
import { BrandMark } from "@/components/common/BrandLogo";

export default function VerbPracticePage() {
  const {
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
    setAnswer,
    result,
    streak,
    isLoading,
    inputRef,
    handleSubmit,
  } = useVerbPractice();

  const [inputMode, setInputMode] = useState<JapaneseInputMode>("hira");

  const handleSelectInputMode = useCallback(
    (nextMode: JapaneseInputMode) => {
      setInputMode((prevMode) => {
        if (answer) {
          if (prevMode === "hira" && /[nN]$/.test(answer)) {
            setAnswer(answer.replace(/[nN]$/, "ん"));
          } else if (prevMode === "kata" && /[nN]$/.test(answer)) {
            setAnswer(answer.replace(/[nN]$/, "ン"));
          }
        }
        return nextMode;
      });
      setTimeout(() => inputRef.current?.focus(), 0);
    },
    [answer, setAnswer, inputRef],
  );

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!e.altKey || e.ctrlKey || e.metaKey) return;
      if (e.key === "1") {
        e.preventDefault();
        handleSelectInputMode("hira");
      } else if (e.key === "2") {
        e.preventDefault();
        handleSelectInputMode("kata");
      } else if (e.key === "3") {
        e.preventDefault();
        handleSelectInputMode("off");
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleSelectInputMode]);

  const levelBadgeText = level === "all" ? "Tất cả (N5–N1)" : `Chỉ ${level}`;

  return (
    <main className="min-h-[calc(100dvh-3.75rem)] bg-[#FAF6EE] bg-[radial-gradient(#E6DFD0_1px,transparent_1px)] bg-size-[20px_20px] py-2.5 px-3 sm:px-5 flex flex-col justify-center">
      <div className="max-w-7xl w-full mx-auto rounded-2xl sm:rounded-3xl bg-white/90 backdrop-blur-xs border border-[#E6DFD0] shadow-xs p-3 sm:p-4 space-y-2.5">
        <header className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-[#E6DFD0]/80">
          <div className="flex items-center gap-2.5">
            <BrandMark className="w-8 h-8 rounded-lg shadow-2xs shrink-0" />
            <div className="flex items-baseline gap-2">
              <h1 className="text-base sm:text-lg font-extrabold text-[#1F2233] leading-tight">
                Luyện chia động từ
              </h1>
              <span className="hidden sm:inline text-xs font-medium text-[#506078]">
                · 動詞の活用
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#FAF6EE] border border-[#E6DFD0] text-[11px] font-bold text-[#1F2233]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#3C4BB4]" />
              <span>{levelBadgeText}</span>
            </div>
            <div className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#FFF1D6] border border-[#E8C98E] text-[11px] font-extrabold text-[#6E3606]">
              <Flame className="w-3 h-3 text-[#C93A25] fill-[#C93A25]" />
              <span>Chuỗi {streak} câu</span>
            </div>
          </div>
        </header>

        <FormSelectorGrid targetForm={targetForm} onSelect={setTargetForm} />

        <div
          className={`grid grid-cols-1 gap-3 items-stretch ${
            showRules ? "lg:grid-cols-12" : ""
          }`}
        >
          <section
            className={`${
              showRules ? "lg:col-span-8" : "max-w-3xl mx-auto w-full"
            } bg-white rounded-2xl border border-[#E6DFD0] shadow-2xs p-3 sm:p-4 space-y-2.5 flex flex-col justify-between`}
          >
            <PracticeFilterBar
              sourceForm={sourceForm}
              onSourceFormChange={setSourceForm}
              group={group}
              onGroupChange={setGroup}
              level={level}
              onLevelChange={setLevel}
              displayMode={displayMode}
              onDisplayModeChange={setDisplayMode}
              showRules={showRules}
              onToggleRules={() => setShowRules((prev) => !prev)}
              streak={streak}
              currentIndex={currentIndex}
              totalQuestions={questions.length}
              history={history}
            />

            <ConjugationQuizCard
              currentVerb={currentVerb}
              targetForm={targetForm}
              displayMode={displayMode}
              answer={answer}
              onAnswerChange={setAnswer}
              result={result}
              inputRef={inputRef}
              onSubmit={handleSubmit}
              isLoading={isLoading}
              inputMode={inputMode}
              onSelectInputMode={handleSelectInputMode}
              showInlineControls={!showRules}
            />
          </section>

          {showRules && (
            <div className="lg:col-span-4">
              <ConjugationRulesPanel
                targetForm={targetForm}
                inputMode={inputMode}
                onSelectInputMode={handleSelectInputMode}
              />
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
