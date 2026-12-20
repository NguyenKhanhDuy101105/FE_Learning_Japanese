"use client";

import { useEffect, useRef, useState } from "react";
import { VocabItem } from "@/types/vocab.types";
import { SavedVocabStatus, SavedVocabularyItem } from "@/types/auth.types";
import {
  MEMORY_STATUS_CONFIG,
  VocabCard,
  VocabMemoryStatus,
} from "@/features/minna-vocab/VocabCard";
import { SavedFilterToolbar } from "./SavedFilterToolbar";
import {
  BADGE_PALETTE,
  EnrichedSavedEntry,
  FRONT_TO_BACKEND_STATUS,
  SortOption,
} from "./saved.utils";

interface SavedVocabListTabProps {
  savedVocabs: SavedVocabularyItem[];
  filteredEntries: EnrichedSavedEntry[];
  counts: {
    total: number;
    mastered: number;
    learning: number;
    unlearned: number;
  };
  lessonOptions: [number, number][];
  searchQuery: string;
  onSearchChange: (q: string) => void;
  selectedLesson: number | "all";
  onLessonChange: (lesson: number | "all") => void;
  selectedStatus: VocabMemoryStatus | "all";
  onStatusChange: (status: VocabMemoryStatus | "all") => void;
  sortBy: SortOption;
  onSortChange: (sort: SortOption) => void;
  showKanji: boolean;
  activeWordId: number | null;
  onSpeakWord: (item: VocabItem) => void;
  onSingleStatusChange: (
    vocabKey: string,
    nextStatus: VocabMemoryStatus,
  ) => Promise<void>;
  onBulkUpdate: (
    keys: string[],
    backendStatus: SavedVocabStatus,
  ) => Promise<boolean>;
}

export function SavedVocabListTab({
  savedVocabs,
  filteredEntries,
  counts,
  lessonOptions,
  searchQuery,
  onSearchChange,
  selectedLesson,
  onLessonChange,
  selectedStatus,
  onStatusChange,
  sortBy,
  onSortChange,
  showKanji,
  activeWordId,
  onSpeakWord,
  onSingleStatusChange,
  onBulkUpdate,
}: SavedVocabListTabProps) {
  const [selectMode, setSelectMode] = useState(false);
  const [selectedKeys, setSelectedKeys] = useState<Set<string>>(new Set());
  const [bulkBanner, setBulkBanner] = useState<{
    count: number;
    targetLabel: string;
    previousStates: { vocabKey: string; status: SavedVocabStatus }[];
  } | null>(null);

  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const cardRefs = useRef(new Map<number, HTMLDivElement>());

  useEffect(() => {
    if (!bulkBanner) return;
    const timer = setTimeout(() => setBulkBanner(null), 6000);
    return () => clearTimeout(timer);
  }, [bulkBanner]);

  useEffect(() => {
    if (activeWordId === null) return;
    const container = scrollContainerRef.current;
    const card = cardRefs.current.get(activeWordId);
    if (!container || !card) return;

    const containerRect = container.getBoundingClientRect();
    const cardRect = card.getBoundingClientRect();
    const isAboveView = cardRect.top < containerRect.top + 16;
    const isBelowView = cardRect.bottom > containerRect.bottom - 16;

    if (isAboveView || isBelowView) {
      const targetScrollTop =
        container.scrollTop +
        (cardRect.top - containerRect.top) -
        container.clientHeight / 2 +
        cardRect.height / 2;

      container.scrollTo({
        top: Math.max(0, targetScrollTop),
        behavior: "smooth",
      });
    }
  }, [activeWordId]);

  const toggleSelectKey = (vocabKey: string) => {
    setSelectedKeys((prev) => {
      const next = new Set(prev);
      if (next.has(vocabKey)) next.delete(vocabKey);
      else next.add(vocabKey);
      return next;
    });
  };

  const handleBulkStatusChange = async (nextStatus: VocabMemoryStatus) => {
    if (selectedKeys.size === 0) return;
    const targetKeys = Array.from(selectedKeys);
    const previousStates = savedVocabs
      .filter((item) => selectedKeys.has(item.vocabKey))
      .map((item) => ({
        vocabKey: item.vocabKey,
        status: item.status || "UNLEARNED",
      }));

    setSelectedKeys(new Set());
    setSelectMode(false);

    const ok = await onBulkUpdate(
      targetKeys,
      FRONT_TO_BACKEND_STATUS[nextStatus],
    );
    if (ok) {
      setBulkBanner({
        count: targetKeys.length,
        targetLabel: MEMORY_STATUS_CONFIG[nextStatus].label,
        previousStates,
      });
    }
  };

  const handleUndoBulk = async () => {
    if (!bulkBanner) return;
    const snapshot = bulkBanner.previousStates;
    setBulkBanner(null);

    await Promise.all(
      snapshot.map((entry) => onBulkUpdate([entry.vocabKey], entry.status)),
    );
  };

  const isAllFilteredSelected =
    filteredEntries.length > 0 &&
    filteredEntries.every((e) => selectedKeys.has(e.saved.vocabKey));

  const handleToggleSelectAllFiltered = () => {
    if (isAllFilteredSelected) {
      setSelectedKeys(new Set());
    } else {
      setSelectedKeys(new Set(filteredEntries.map((e) => e.saved.vocabKey)));
    }
  };

  return (
    <div className="rounded-3xl bg-[#ECEEFB]/65 border border-[#C7CEFA] p-4 sm:p-6 shadow-2xs space-y-4">
      <SavedFilterToolbar
        searchQuery={searchQuery}
        onSearchChange={onSearchChange}
        selectedLesson={selectedLesson}
        onLessonChange={onLessonChange}
        lessonOptions={lessonOptions}
        selectedStatus={selectedStatus}
        onStatusChange={onStatusChange}
        counts={counts}
        sortBy={sortBy}
        onSortChange={onSortChange}
        selectMode={selectMode}
        onToggleSelectMode={() =>
          setSelectMode((prev) => {
            if (prev) setSelectedKeys(new Set());
            return !prev;
          })
        }
        selectedCount={selectedKeys.size}
        onBulkStatusChange={handleBulkStatusChange}
        onClearSelection={() => {
          setSelectedKeys(new Set());
          setSelectMode(false);
        }}
        bulkBanner={bulkBanner}
        onUndoBulk={handleUndoBulk}
        filteredCount={filteredEntries.length}
        isAllFilteredSelected={isAllFilteredSelected}
        onToggleSelectAllFiltered={handleToggleSelectAllFiltered}
      />

      {filteredEntries.length === 0 ? (
        <div className="rounded-2xl bg-white/80 border border-[#D8DFF8] py-10 px-4 text-center text-xs sm:text-sm font-bold text-[#506078]">
          Không tìm thấy từ vựng nào khớp với bộ lọc hiện tại.
        </div>
      ) : (
        <div
          ref={scrollContainerRef}
          className="max-h-136 overflow-y-auto pt-1.5 pl-1 pr-2 pb-2 -mt-1.5 -ml-1 scrollbar-thin [scrollbar-color:#B4BEF2_transparent]"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 items-stretch">
            {filteredEntries.map(({ saved, vocab: item, status }, idx) => (
              <VocabCard
                key={saved.vocabKey}
                item={item}
                index={idx}
                showKanji={showKanji}
                isActive={activeWordId === item.id}
                badgeBg={BADGE_PALETTE[idx % BADGE_PALETTE.length]}
                onSpeak={onSpeakWord}
                status={status}
                onChangeStatus={(nextStatus) =>
                  onSingleStatusChange(saved.vocabKey, nextStatus)
                }
                showLessonBadge
                selectable={selectMode}
                selected={selectedKeys.has(saved.vocabKey)}
                onToggleSelect={() => toggleSelectKey(saved.vocabKey)}
                cardRef={(el) => {
                  if (el) cardRefs.current.set(item.id, el);
                  else cardRefs.current.delete(item.id);
                }}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
