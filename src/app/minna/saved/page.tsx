"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { useLessonVocab } from "@/hooks/useLessonVocab";
import { VocabTabKey } from "@/types/vocab.types";
import { SavedVocabStatus } from "@/types/auth.types";
import { ApiError } from "@/lib/api-client";
import { showToast } from "@/lib/toast";
import { LessonPracticeTabs } from "@/features/minna-vocab/LessonPracticeTabs";
import { VocabAudioBar } from "@/features/minna-vocab/VocabAudioBar";
import { VocabMemoryStatus } from "@/features/minna-vocab/VocabCard";
import { FlashcardTab } from "@/features/minna-vocab/FlashcardTab";
import { MatchingTab } from "@/features/minna-vocab/MatchingTab";
import { QuizTab } from "@/features/minna-vocab/QuizTab";
import { TypingTab } from "@/features/minna-vocab/TypingTab";
import { ListeningTab } from "@/features/minna-vocab/ListeningTab";
import { SavedVocabHeader } from "@/features/minna-saved/SavedVocabHeader";
import { SavedVocabListTab } from "@/features/minna-saved/SavedVocabListTab";
import { SavedVocabEmptyState } from "@/features/minna-saved/SavedVocabEmptyState";
import {
  BACKEND_TO_FRONT_STATUS,
  FRONT_TO_BACKEND_STATUS,
  SortOption,
  mapSavedToVocabItem,
} from "@/features/minna-saved/saved.utils";

export default function SavedVocabPage() {
  const router = useRouter();
  const { user, loading, savedVocabs, updateSavedVocabStatus } = useAuth();

  const [activeTab, setActiveTab] = useState<VocabTabKey>("list");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedLesson, setSelectedLesson] = useState<number | "all">("all");
  const [selectedStatus, setSelectedStatus] = useState<
    VocabMemoryStatus | "all"
  >("all");
  const [sortBy, setSortBy] = useState<SortOption>("newest");

  useEffect(() => {
    if (!loading && !user) router.replace("/login");
  }, [loading, user, router]);

  const handleSingleStatusChange = async (
    vocabKey: string,
    nextStatus: VocabMemoryStatus,
  ) => {
    try {
      await updateSavedVocabStatus(
        vocabKey,
        FRONT_TO_BACKEND_STATUS[nextStatus],
      );
    } catch (err) {
      showToast.error(
        err instanceof ApiError
          ? err.message
          : "Không thể cập nhật trạng thái từ vựng.",
      );
    }
  };

  const handleBulkUpdate = async (
    keys: string[],
    backendStatus: SavedVocabStatus,
  ) => {
    try {
      await Promise.all(
        keys.map((key) => updateSavedVocabStatus(key, backendStatus)),
      );
      return true;
    } catch {
      showToast.error("Có lỗi xảy ra khi cập nhật trạng thái.");
      return false;
    }
  };

  const enrichedItems = useMemo(
    () =>
      savedVocabs.map((saved) => ({
        saved,
        vocab: mapSavedToVocabItem(saved),
        status: BACKEND_TO_FRONT_STATUS[saved.status || "UNLEARNED"],
      })),
    [savedVocabs],
  );

  const statusMap = useMemo(() => {
    const map: Record<string, VocabMemoryStatus> = {};
    for (const entry of enrichedItems) {
      map[entry.saved.vocabKey] = entry.status;
    }
    return map;
  }, [enrichedItems]);

  const counts = useMemo(() => {
    let mastered = 0;
    let learning = 0;
    let unlearned = 0;
    for (const entry of enrichedItems) {
      if (entry.status === "mastered") mastered++;
      else if (entry.status === "learning") learning++;
      else unlearned++;
    }
    return { total: enrichedItems.length, mastered, learning, unlearned };
  }, [enrichedItems]);

  const lessonOptions = useMemo(() => {
    const map = new Map<number, number>();
    for (const entry of enrichedItems) {
      map.set(entry.saved.lesson, (map.get(entry.saved.lesson) || 0) + 1);
    }
    return Array.from(map.entries()).sort((a, b) => a[0] - b[0]);
  }, [enrichedItems]);

  const filteredEntries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const list = enrichedItems.filter(({ saved, vocab, status }) => {
      if (selectedLesson !== "all" && saved.lesson !== selectedLesson)
        return false;
      if (selectedStatus !== "all" && status !== selectedStatus) return false;
      if (!q) return true;

      return (
        vocab.hiragana.toLowerCase().includes(q) ||
        vocab.kanji.toLowerCase().includes(q) ||
        vocab.romaji.toLowerCase().includes(q) ||
        vocab.meaning.toLowerCase().includes(q)
      );
    });

    return [...list].sort((a, b) => {
      if (sortBy === "oldest") {
        return (
          new Date(a.saved.createdAt).getTime() -
          new Date(b.saved.createdAt).getTime()
        );
      }
      if (sortBy === "lesson-asc") return a.saved.lesson - b.saved.lesson;
      if (sortBy === "alpha")
        return a.vocab.hiragana.localeCompare(b.vocab.hiragana, "ja");
      return (
        new Date(b.saved.createdAt).getTime() -
        new Date(a.saved.createdAt).getTime()
      );
    });
  }, [enrichedItems, searchQuery, selectedLesson, selectedStatus, sortBy]);

  const practiceItems = useMemo(
    () => filteredEntries.map((entry) => entry.vocab),
    [filteredEntries],
  );

  const flashcardItems = useMemo(() => {
    const nonMastered = practiceItems.filter((item) => {
      const key = `minna_${String(item.lesson).padStart(2, "0")}_${item.id}`;
      return statusMap[key] !== "mastered";
    });
    return nonMastered.length > 0 ? nonMastered : practiceItems;
  }, [practiceItems, statusMap]);

  const vocab = useLessonVocab(practiceItems);

  if (loading || !user) {
    return (
      <main className="min-h-screen bg-[#FAF6EE] flex items-center justify-center text-sm font-bold text-[#506078]">
        Đang tải kho từ vựng đã lưu...
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#FAF6EE] bg-[radial-gradient(#E6DFD0_1px,transparent_1px)] bg-size-[20px_20px] py-4 sm:py-5 px-4 sm:px-6">
      <div className="max-w-5xl mx-auto space-y-3">
        <SavedVocabHeader
          counts={counts}
          onQuickReview={() => {
            vocab.stopAudio();
            setActiveTab("flashcard");
          }}
        />

        {counts.total === 0 ? (
          <SavedVocabEmptyState />
        ) : (
          <>
            <div className="sticky top-17 z-30 space-y-2">
              <LessonPracticeTabs
                activeTab={activeTab}
                totalWords={filteredEntries.length}
                onSelectTab={(tab) => {
                  vocab.stopAudio();
                  setActiveTab(tab);
                }}
              />

              {activeTab === "list" && (
                <VocabAudioBar
                  totalWords={filteredEntries.length}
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
                <SavedVocabListTab
                  savedVocabs={savedVocabs}
                  filteredEntries={filteredEntries}
                  counts={counts}
                  lessonOptions={lessonOptions}
                  searchQuery={searchQuery}
                  onSearchChange={setSearchQuery}
                  selectedLesson={selectedLesson}
                  onLessonChange={setSelectedLesson}
                  selectedStatus={selectedStatus}
                  onStatusChange={setSelectedStatus}
                  sortBy={sortBy}
                  onSortChange={setSortBy}
                  showKanji={vocab.showKanji}
                  activeWordId={vocab.activeWordId}
                  onSpeakWord={vocab.speakWord}
                  onSingleStatusChange={handleSingleStatusChange}
                  onBulkUpdate={handleBulkUpdate}
                />
              )}

              {activeTab === "flashcard" && (
                <FlashcardTab
                  items={flashcardItems}
                  level="N5–N4"
                  showKanji={vocab.showKanji}
                  onSpeak={vocab.speakWord}
                  statusMap={statusMap}
                  onUpdateStatus={(item, nextStatus) => {
                    const key = `minna_${String(item.lesson).padStart(2, "0")}_${item.id}`;
                    handleSingleStatusChange(key, nextStatus);
                  }}
                />
              )}
              {activeTab === "matching" && (
                <MatchingTab
                  items={practiceItems}
                  showKanji={vocab.showKanji}
                />
              )}
              {activeTab === "quiz" && (
                <QuizTab
                  items={practiceItems}
                  showKanji={vocab.showKanji}
                  onSpeak={vocab.speakWord}
                />
              )}
              {activeTab === "typing" && (
                <TypingTab items={practiceItems} onSpeak={vocab.speakWord} />
              )}
              {activeTab === "listening" && (
                <ListeningTab items={practiceItems} onSpeak={vocab.speakWord} />
              )}
            </section>
          </>
        )}
      </div>
    </main>
  );
}
