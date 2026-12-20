"use client";

import { useEffect, useRef } from "react";
import { Lightbulb } from "lucide-react";
import { VocabItem } from "@/types/vocab.types";
import {
  VocabCard,
  type VocabMemoryStatus,
} from "@/features/minna-vocab/VocabCard";

interface VocabListTabProps {
  items: VocabItem[];
  showKanji: boolean;
  activeWordId: number | null;
  onSpeak: (item: VocabItem) => void;
  statusMap?: Record<string, VocabMemoryStatus>;
  onUpdateStatus?: (item: VocabItem, status: VocabMemoryStatus) => void;
}

const BADGE_PALETTE = [
  "bg-[#3C4BB4]",
  "bg-[#CC3A6F]",
  "bg-[#A9540B]",
  "bg-[#2E7D5B]",
];

export function VocabListTab({
  items,
  showKanji,
  activeWordId,
  onSpeak,
  statusMap,
  onUpdateStatus,
}: VocabListTabProps) {
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const cardRefs = useRef(new Map<number, HTMLDivElement>());

  useEffect(() => {
    if (activeWordId === null) return;

    const container = scrollContainerRef.current;
    const card = cardRefs.current.get(activeWordId);
    if (!container || !card) return;

    const containerRect = container.getBoundingClientRect();
    const cardRect = card.getBoundingClientRect();
    const topBuffer = 16;
    const bottomBuffer = 16;

    const isAboveView = cardRect.top < containerRect.top + topBuffer;
    const isBelowView = cardRect.bottom > containerRect.bottom - bottomBuffer;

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

  return (
    <div className="rounded-3xl bg-[#ECEEFB]/65 border border-[#C7CEFA] p-4 sm:p-6 shadow-2xs space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-extrabold text-[#232C73]">
          Tổng cộng {items.length} từ vựng
        </span>
        <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-white/90 border border-[#E8C98E] text-xs font-semibold text-[#6E3606] shadow-2xs">
          <Lightbulb className="w-3.5 h-3.5 text-[#A9540B]" />
          <span>Nhấn vào từ bất kỳ để nghe phát âm nhé!</span>
        </span>
      </div>

      <div
        ref={scrollContainerRef}
        className="max-h-118 overflow-y-auto pt-2.5 pl-2.5 pr-2 pb-1 scrollbar-thin [scrollbar-color:#B4BEF2_transparent]"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 items-stretch">
          {items.map((item, idx) => {
            const vocabKey = `minna_${String(item.lesson).padStart(2, "0")}_${item.id}`;
            const cardStatus = onUpdateStatus
              ? (statusMap?.[vocabKey] ?? "unlearned")
              : statusMap?.[vocabKey];

            return (
              <VocabCard
                key={item.id}
                item={item}
                index={idx}
                showKanji={showKanji}
                isActive={activeWordId === item.id}
                badgeBg={BADGE_PALETTE[idx % BADGE_PALETTE.length]}
                onSpeak={onSpeak}
                status={cardStatus}
                onChangeStatus={
                  onUpdateStatus
                    ? (nextStatus) => onUpdateStatus(item, nextStatus)
                    : undefined
                }
                cardRef={(el) => {
                  if (el) {
                    cardRefs.current.set(item.id, el);
                  } else {
                    cardRefs.current.delete(item.id);
                  }
                }}
              />
            );
          })}
        </div>
      </div>
    </div>
  );
}
