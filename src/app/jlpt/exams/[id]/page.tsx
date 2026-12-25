"use client";

import { useEffect, useMemo, useState } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { jlptService } from "@/services/jlpt.service";
import type {
  JlptAnswerDraft,
  JlptExamDetail,
  JlptMondaiDto,
  JlptQuestionDto,
  JlptSectionDto,
  JlptSectionKey,
  JlptStimulusDto,
} from "@/types/jlpt.types";
import { ExamTopBar, MondaiRenderer, QuestionPalette } from "@/features/jlpt";
import { useAutoSaveAnswers } from "@/hooks/useAutoSaveAnswers";
import { useExamTimer } from "@/hooks/useExamTimer";

interface FlattenedQuestion {
  question: JlptQuestionDto;
  mondai: JlptMondaiDto;
  stimulus?: JlptStimulusDto;
}

function flattenSectionQuestions(section: JlptSectionDto): FlattenedQuestion[] {
  const result: FlattenedQuestion[] = [];
  for (const mondai of section.mondais ?? []) {
    const stimuli = mondai.stimuli ?? [];
    for (const q of mondai.questions ?? []) {
      const stimulus =
        stimuli.find((s) => s.id === q.stimulusGroupId) ?? stimuli[0];
      result.push({ question: q, mondai, stimulus });
    }
  }
  return result;
}

export default function JlptExamRoomPage() {
  const params = useParams<{ id: string }>();
  const searchParams = useSearchParams();
  const router = useRouter();

  const examId = Number(params.id);
  const initialAttemptId = Number(searchParams.get("attemptId") || 0) || null;

  const [exam, setExam] = useState<JlptExamDetail | null>(null);
  const [attemptId, setAttemptId] = useState<number | null>(initialAttemptId);
  const [activeSectionKey, setActiveSectionKey] =
    useState<JlptSectionKey>("vocab");
  const [lockedSections, setLockedSections] = useState<Set<JlptSectionKey>>(
    () => new Set(),
  );
  const [currentQuestionId, setCurrentQuestionId] = useState<number | null>(
    null,
  );
  const [answers, setAnswers] = useState<Record<number, number | null>>({});
  const [flaggedIds, setFlaggedIds] = useState<Set<number>>(() => new Set());
  const [starSlotsMap, setStarSlotsMap] = useState<
    Record<number, (number | null)[]>
  >({});
  const [selectedSlotIndex, setSelectedSlotIndex] = useState<number | null>(0);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!Number.isFinite(examId) || examId <= 0) return;
    let active = true;

    async function load() {
      const [detail, attempt] = await Promise.all([
        jlptService.getExamDetail(examId),
        initialAttemptId
          ? Promise.resolve(null)
          : jlptService.startAttempt(examId),
      ]);

      if (!active) return;
      setExam(detail);

      if (attempt) {
        setAttemptId(attempt.id);
        const mapped: Record<number, number | null> = {};
        for (const a of attempt.answers ?? []) {
          mapped[a.questionId] = a.selectedIndex;
        }
        setAnswers(mapped);
      }

      const firstSection = detail.sections[0];
      if (firstSection) {
        setActiveSectionKey(firstSection.sectionKey);
        const firstQ = flattenSectionQuestions(firstSection)[0]?.question.id;
        setCurrentQuestionId(firstQ ?? null);
      }
    }

    void load();
    return () => {
      active = false;
    };
  }, [examId, initialAttemptId]);

  const sectionsWithLock = useMemo(() => {
    if (!exam) return [];
    return exam.sections.map((s) => ({
      ...s,
      locked: lockedSections.has(s.sectionKey),
    }));
  }, [exam, lockedSections]);

  const currentSection = useMemo(
    () =>
      sectionsWithLock.find((s) => s.sectionKey === activeSectionKey) ??
      sectionsWithLock[0],
    [sectionsWithLock, activeSectionKey],
  );

  const flatQuestions = useMemo(
    () => (currentSection ? flattenSectionQuestions(currentSection) : []),
    [currentSection],
  );

  const currentIndex = Math.max(
    0,
    flatQuestions.findIndex((item) => item.question.id === currentQuestionId),
  );
  const currentItem = flatQuestions[currentIndex] ?? flatQuestions[0];

  const { savedAt, saving, flushSave } = useAutoSaveAnswers(attemptId, answers);

  const handleSubmit = async () => {
    if (!attemptId || submitting) return;
    setSubmitting(true);
    try {
      const payload: JlptAnswerDraft[] = Object.entries(answers).map(
        ([questionId, selectedIndex]) => ({
          questionId: Number(questionId),
          selectedIndex,
        }),
      );
      const res = await jlptService.submitAttempt(attemptId, payload);
      router.push(`/jlpt/attempts/${res.attemptId}/result`);
    } finally {
      setSubmitting(false);
    }
  };

  const handleSectionExpire = () => {
    if (!currentSection) return;
    void flushSave();
    const nextLocked = new Set(lockedSections).add(currentSection.sectionKey);
    setLockedSections(nextLocked);

    const idx = sectionsWithLock.findIndex(
      (s) => s.sectionKey === currentSection.sectionKey,
    );
    const nextSection = sectionsWithLock
      .slice(idx + 1)
      .find((s) => !nextLocked.has(s.sectionKey));

    if (nextSection) {
      setActiveSectionKey(nextSection.sectionKey);
      const firstQ = flattenSectionQuestions(nextSection)[0]?.question.id;
      setCurrentQuestionId(firstQ ?? null);
    } else {
      void handleSubmit();
    }
  };

  const { secondsLeft } = useExamTimer(
    currentSection?.durationSeconds ?? 25 * 60,
    handleSectionExpire,
    !exam || Boolean(currentSection?.locked),
  );

  const answeredCount = useMemo(
    () =>
      Object.values(answers).filter((v) => v !== undefined && v !== null)
        .length,
    [answers],
  );

  const totalExamQuestions = useMemo(
    () =>
      (exam?.sections ?? []).reduce(
        (sum, s) => sum + flattenSectionQuestions(s).length,
        0,
      ),
    [exam],
  );

  const toggleFlag = (id: number) => {
    setFlaggedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const currentQuestion = currentItem?.question;
  const currentStarSlots = useMemo(() => {
    if (!currentQuestion) return [];
    return starSlotsMap[currentQuestion.id] ?? [null, null, null, null];
  }, [currentQuestion, starSlotsMap]);

  const handlePlaceStarToken = (tokenIndex: number) => {
    if (!currentQuestion) return;
    const base = [...currentStarSlots];
    const targetSlot =
      selectedSlotIndex !== null && base[selectedSlotIndex] === null
        ? selectedSlotIndex
        : base.findIndex((v) => v === null);
    if (targetSlot === -1) return;

    base[targetSlot] = tokenIndex;
    setStarSlotsMap((prev) => ({ ...prev, [currentQuestion.id]: base }));
    setAnswers((prev) => ({ ...prev, [currentQuestion.id]: tokenIndex }));

    const nextEmpty = base.findIndex((v) => v === null);
    setSelectedSlotIndex(nextEmpty === -1 ? null : nextEmpty);
  };

  const handleResetStar = () => {
    if (!currentQuestion) return;
    const empty: (number | null)[] = [null, null, null, null];
    setStarSlotsMap((prev) => ({ ...prev, [currentQuestion.id]: empty }));
    setSelectedSlotIndex(0);
    setAnswers((prev) => ({ ...prev, [currentQuestion.id]: null }));
  };

  if (!exam || !currentSection || !currentItem) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-10 text-sm font-bold text-[#506078]">
        Đang tải đề thi...
      </div>
    );
  }

  const questionIds = flatQuestions.map((item) => item.question.id);
  const firstNum = flatQuestions[0]?.question.questionNumber ?? 1;
  const lastNum =
    flatQuestions[flatQuestions.length - 1]?.question.questionNumber ??
    flatQuestions.length;

  return (
    <div className="min-h-dvh bg-[#FAF6EE]">
      <ExamTopBar
        code={exam.code}
        title={exam.title}
        level={exam.level}
        sections={sectionsWithLock}
        activeSection={currentSection.sectionKey}
        onSelectSection={(key) => {
          setActiveSectionKey(key);
          const sec = sectionsWithLock.find((s) => s.sectionKey === key);
          const firstQ = sec
            ? flattenSectionQuestions(sec)[0]?.question.id
            : null;
          if (firstQ) setCurrentQuestionId(firstQ);
        }}
        savedAt={savedAt}
        saving={saving}
        secondsLeft={secondsLeft}
        onSubmit={() => void handleSubmit()}
        submitting={submitting}
      />

      <main className="mx-auto grid max-w-7xl grid-cols-1 gap-5 px-4 py-6 lg:grid-cols-[1fr_300px]">
        <div className="space-y-4">
          <MondaiRenderer
            sectionKey={currentSection.sectionKey}
            question={currentItem.question}
            mondai={currentItem.mondai}
            stimulus={currentItem.stimulus}
            selectedOption={answers[currentItem.question.id]}
            onSelectOption={(idx) =>
              setAnswers((prev) => ({
                ...prev,
                [currentItem.question.id]: idx,
              }))
            }
            starSlots={currentStarSlots}
            selectedSlotIndex={selectedSlotIndex}
            onSelectSlot={setSelectedSlotIndex}
            onPlaceStarToken={handlePlaceStarToken}
            onResetStar={handleResetStar}
          />

          <div className="flex items-center justify-between rounded-2xl border border-[#E6DFD0] bg-white px-4 py-3">
            <button
              type="button"
              disabled={currentIndex <= 0}
              onClick={() =>
                setCurrentQuestionId(
                  flatQuestions[currentIndex - 1].question.id,
                )
              }
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#E6DFD0] bg-[#FAF6EE] px-3.5 py-2 text-xs font-extrabold text-[#1F2233] disabled:opacity-40"
            >
              <ChevronLeft className="h-4 w-4" /> Câu trước
            </button>

            <span className="text-xs font-extrabold text-[#506078]">
              Câu {currentIndex + 1}/{flatQuestions.length}
            </span>

            <button
              type="button"
              disabled={currentIndex >= flatQuestions.length - 1}
              onClick={() =>
                setCurrentQuestionId(
                  flatQuestions[currentIndex + 1].question.id,
                )
              }
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#E6DFD0] bg-[#FAF6EE] px-3.5 py-2 text-xs font-extrabold text-[#1F2233] disabled:opacity-40"
            >
              Câu tiếp <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        <QuestionPalette
          sectionLabel={currentSection.title}
          rangeLabel={`${firstNum}-${lastNum}`}
          totalQuestions={totalExamQuestions}
          answeredCount={answeredCount}
          questionIds={questionIds}
          currentQuestionId={currentItem.question.id}
          answers={answers}
          flaggedIds={flaggedIds}
          onSelectQuestion={setCurrentQuestionId}
          onToggleFlag={toggleFlag}
          lockNotice={
            currentSection.locked
              ? `Hết giờ phần ${currentSection.title} thì không quay lại được.`
              : undefined
          }
        />
      </main>
    </div>
  );
}
