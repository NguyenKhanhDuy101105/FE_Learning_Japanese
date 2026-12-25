"use client";

import type {
  JlptMondaiDto,
  JlptQuestionDto,
  JlptSectionKey,
  JlptStimulusDto,
} from "@/types/jlpt.types";
import { ListeningPlayerCard } from "./ListeningPlayerCard";
import { StarSentenceBuilder } from "./StarSentenceBuilder";

interface MondaiRendererProps {
  sectionKey: JlptSectionKey;
  mondai: JlptMondaiDto;
  stimulus?: JlptStimulusDto;
  question: JlptQuestionDto;
  selectedOption: number | null | undefined;
  onSelectOption: (index: number) => void;
  starSlots: (number | null)[];
  selectedSlotIndex: number | null;
  onSelectSlot: (slotIndex: number) => void;
  onPlaceStarToken: (tokenIndex: number) => void;
  onResetStar: () => void;
}

export function MondaiRenderer({
  sectionKey,
  mondai,
  stimulus,
  question,
  selectedOption,
  onSelectOption,
  starSlots,
  selectedSlotIndex,
  onSelectSlot,
  onPlaceStarToken,
  onResetStar,
}: MondaiRendererProps) {
  const options = [
    question.option1,
    question.option2,
    question.option3,
    question.option4,
  ];
  const isStarOrder = question.prompt.includes("★");
  const isListening = sectionKey === "listening" || Boolean(stimulus?.audioUrl);

  return (
    <section className="space-y-4 rounded-3xl border border-[#E6DFD0] bg-white p-5 shadow-[0_6px_20px_rgba(35,44,115,0.05)]">
      <div className="space-y-1 border-b border-[#E6DFD0] pb-3">
        <div className="text-xs font-extrabold uppercase tracking-wider text-[#3C4BB4]">
          {mondai.mondaiCode}
        </div>
        <h1 className="text-base font-extrabold text-[#1F2233]">
          {mondai.title}
        </h1>
        {mondai.instruction && (
          <p className="font-jp text-xs text-[#506078]">{mondai.instruction}</p>
        )}
      </div>

      {stimulus?.passageText && (
        <div className="whitespace-pre-line rounded-2xl border border-[#E6DFD0] bg-[#FAF6EE] p-4 font-jp text-sm leading-relaxed text-[#1F2233]">
          {stimulus.passageText}
        </div>
      )}

      {stimulus?.passageTextB && (
        <div className="whitespace-pre-line rounded-2xl border border-[#E6DFD0] bg-[#FAF6EE] p-4 font-jp text-sm leading-relaxed text-[#1F2233]">
          {stimulus.passageTextB}
        </div>
      )}

      {isListening && (
        <ListeningPlayerCard
          audioUrl={stimulus?.audioUrl ?? undefined}
          imageUrl={stimulus?.imageUrl ?? undefined}
        />
      )}

      <div className="flex items-start gap-3">
        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#ECEEFB] text-xs font-extrabold text-[#3C4BB4]">
          {question.questionNumber}
        </span>
        <p className="font-jp text-base font-bold leading-relaxed text-[#1F2233]">
          {question.prompt}
        </p>
      </div>

      {isStarOrder ? (
        <StarSentenceBuilder
          tokens={options}
          slots={starSlots}
          selectedSlotIndex={selectedSlotIndex}
          onSelectSlot={onSelectSlot}
          onPlaceToken={onPlaceStarToken}
          onReset={onResetStar}
        />
      ) : (
        <div className="grid gap-2.5">
          {options.map((opt, idx) => {
            const active = selectedOption === idx;
            return (
              <button
                key={`${question.id}-${idx}`}
                type="button"
                onClick={() => onSelectOption(idx)}
                className={`flex cursor-pointer items-center gap-3 rounded-2xl border px-4 py-3 text-left transition ${
                  active
                    ? "border-[#3C4BB4] bg-[#ECEEFB] text-[#3C4BB4]"
                    : "border-[#E6DFD0] bg-white text-[#1F2233] hover:bg-[#FAF6EE]"
                }`}
              >
                <span
                  className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-extrabold ${
                    active
                      ? "bg-[#3C4BB4] text-white"
                      : "bg-[#FAF6EE] text-[#506078]"
                  }`}
                >
                  {idx + 1}
                </span>
                <span className="font-jp text-sm font-bold">{opt}</span>
              </button>
            );
          })}
        </div>
      )}
    </section>
  );
}
