"use client";

import {
  useState,
  useEffect,
  useMemo,
  use,
  useCallback,
  Suspense,
} from "react";
import { VocabItem, VocabTabKey } from "@/types/vocab.types";
import type { VocabMemoryStatusApi } from "@/types/user.type";
import type { VocabMemoryStatus } from "@/features/minna-vocab/VocabCard";
import { fetchLessonDetail } from "@/services/vocab.service";
import { userService } from "@/services/user.service";
import { useAuth } from "@/context/AuthContext";
import { useLessonVocab } from "@/hooks/useLessonVocab";
import { LessonDetailHeader } from "@/features/minna-vocab/LessonDetailHeader";
import { LessonPracticeTabs } from "@/features/minna-vocab/LessonPracticeTabs";
import { VocabAudioBar } from "@/features/minna-vocab/VocabAudioBar";
import { VocabListTab } from "@/features/minna-vocab/VocabListTab";
import { FlashcardTab } from "@/features/minna-vocab/FlashcardTab";
import { MatchingTab } from "@/features/minna-vocab/MatchingTab";
import { QuizTab } from "@/features/minna-vocab/QuizTab";
import { TypingTab } from "@/features/minna-vocab/TypingTab";
import { ListeningTab } from "@/features/minna-vocab/ListeningTab";

const STATUS_TO_API: Record<VocabMemoryStatus, VocabMemoryStatusApi> = {
  unlearned: "UNLEARNED",
  learning: "LEARNING",
  mastered: "MASTERED",
};

function LessonDetailContent({
  params,
}: {
  params: Promise<{ lesson: string }>;
}) {
  const { lesson } = use(params);
  const lessonNum = Number(lesson) || 1;
  const { user, refreshUserData } = useAuth();

  const [lessonState, setLessonState] = useState<{
    lesson: number;
    title: string;
    level: string;
    items: VocabItem[];
  }>({
    lesson: lessonNum,
    title: `Bài ${lessonNum}`,
    level: lessonNum <= 25 ? "N5" : "N4",
    items: [],
  });
  const [activeTab, setActiveTab] = useState<VocabTabKey>("list");
  const [progressState, setProgressState] = useState<{
    userId: number | null;
    lesson: number;
    map: Record<string, VocabMemoryStatus>;
  }>({
    userId: null,
    lesson: lessonNum,
    map: {},
  });

  useEffect(() => {
    let mounted = true;
    fetchLessonDetail(lessonNum)
      .then((res) => {
        if (mounted) {
          setLessonState({
            lesson: lessonNum,
            title: res.title,
            level: res.level,
            items: res.items,
          });
        }
      })
      .catch(console.error);

    return () => {
      mounted = false;
    };
  }, [lessonNum]);

  useEffect(() => {
    if (!user) return;
    let mounted = true;

    userService
      .getLessonProgress(lessonNum)
      .then((res) => {
        if (mounted) {
          setProgressState({
            userId: user.id,
            lesson: lessonNum,
            map: res.statusMap ?? {},
          });
        }
      })
      .catch(console.error);

    return () => {
      mounted = false;
    };
  }, [lessonNum, user]);

  const title =
    lessonState.lesson === lessonNum ? lessonState.title : `Bài ${lessonNum}`;
  const level =
    lessonState.lesson === lessonNum
      ? lessonState.level
      : lessonNum <= 25
        ? "N5"
        : "N4";
  const items = lessonState.lesson === lessonNum ? lessonState.items : [];

  const statusMap = useMemo(
    () =>
      user &&
      progressState.userId === user.id &&
      progressState.lesson === lessonNum
        ? progressState.map
        : {},
    [user, progressState, lessonNum],
  );

  const handleUpdateWordStatus = useCallback(
    async (item: VocabItem, nextStatus: VocabMemoryStatus) => {
      if (!user) return;
      const vocabKey = `minna_${String(item.lesson).padStart(2, "0")}_${item.id}`;
      const prevStatus = statusMap[vocabKey];

      setProgressState((prev) => ({
        userId: user.id,
        lesson: lessonNum,
        map: {
          ...(prev.userId === user.id && prev.lesson === lessonNum
            ? prev.map
            : {}),
          [vocabKey]: nextStatus,
        },
      }));

      try {
        await userService.updateWordProgress(item.id, {
          status: STATUS_TO_API[nextStatus],
        });
        await refreshUserData();
      } catch (err) {
        console.error(err);
        setProgressState((prev) => {
          const base =
            prev.userId === user.id && prev.lesson === lessonNum
              ? { ...prev.map }
              : {};
          if (prevStatus) {
            base[vocabKey] = prevStatus;
          } else {
            delete base[vocabKey];
          }
          return {
            userId: user.id,
            lesson: lessonNum,
            map: base,
          };
        });
      }
    },
    [statusMap, user, lessonNum, refreshUserData],
  );

  const vocab = useLessonVocab(items);

  const masteredCount = items.reduce((acc, item) => {
    const key = `minna_${String(item.lesson).padStart(2, "0")}_${item.id}`;
    return statusMap[key] === "mastered" ? acc + 1 : acc;
  }, 0);

  return (
    <div className="max-w-5xl mx-auto space-y-3">
      <LessonDetailHeader
        lessonNum={lessonNum}
        title={title}
        level={level}
        masteredCount={masteredCount}
        totalWords={items.length}
        onNavigate={vocab.stopAudio}
      />

      <div className="sticky top-17 z-30 space-y-2">
        <LessonPracticeTabs
          activeTab={activeTab}
          totalWords={items.length}
          onSelectTab={(tab) => {
            vocab.stopAudio();
            setActiveTab(tab);
          }}
        />

        {activeTab === "list" && (
          <VocabAudioBar
            totalWords={items.length}
            isPlayingAll={vocab.isPlayingAll}
            onTogglePlayAll={vocab.playAll}
            speed={vocab.speed}
            onSpeedChange={vocab.setSpeed}
            autoPlay={vocab.autoPlay}
            onAutoPlayChange={vocab.setAutoPlay}
            showKanji={vocab.showKanji}
            onShowKanjiChange={vocab.setShowKanji}
          />
        )}
      </div>

      <section>
        {activeTab === "list" && (
          <VocabListTab
            items={items}
            showKanji={vocab.showKanji}
            activeWordId={vocab.activeWordId}
            onSpeak={vocab.speakWord}
            statusMap={statusMap}
            onUpdateStatus={user ? handleUpdateWordStatus : undefined}
          />
        )}
        {activeTab === "flashcard" && (
          <FlashcardTab
            key={lessonNum}
            items={items}
            level={level}
            showKanji={vocab.showKanji}
            onSpeak={vocab.speakWord}
            statusMap={statusMap}
            onUpdateStatus={user ? handleUpdateWordStatus : undefined}
          />
        )}
        {activeTab === "matching" && (
          <MatchingTab
            key={`${lessonNum}-${items.length}`}
            items={items}
            showKanji={vocab.showKanji}
          />
        )}
        {activeTab === "quiz" && (
          <QuizTab
            key={`${lessonNum}-${items.length}`}
            items={items}
            showKanji={vocab.showKanji}
            onSpeak={vocab.speakWord}
          />
        )}
        {activeTab === "typing" && (
          <TypingTab
            key={`${lessonNum}-${items.length}`}
            items={items}
            onSpeak={vocab.speakWord}
          />
        )}
        {activeTab === "listening" && (
          <ListeningTab
            key={`${lessonNum}-${items.length}`}
            items={items}
            onSpeak={vocab.speakWord}
          />
        )}
      </section>
    </div>
  );
}

export default function MinnaLessonDetailPage({
  params,
}: {
  params: Promise<{ lesson: string }>;
}) {
  return (
    <main className="min-h-screen bg-[#FAF6EE] bg-[radial-gradient(#E6DFD0_1px,transparent_1px)] bg-size-[20px_20px] py-4 px-4 sm:px-6">
      <Suspense
        fallback={
          <div className="max-w-5xl mx-auto py-20 text-center text-sm font-medium text-[#506078]">
            Đang tải nội dung bài học...
          </div>
        }
      >
        <LessonDetailContent params={params} />
      </Suspense>
    </main>
  );
}
