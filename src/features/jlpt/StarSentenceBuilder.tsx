"use client";

interface StarSentenceBuilderProps {
  tokens: string[];
  slots: (number | null)[];
  selectedSlotIndex: number | null;
  onSelectSlot: (slotIndex: number) => void;
  onPlaceToken: (tokenIndex: number) => void;
  onReset: () => void;
}

export function StarSentenceBuilder({
  tokens,
  slots,
  selectedSlotIndex,
  onSelectSlot,
  onPlaceToken,
  onReset,
}: StarSentenceBuilderProps) {
  const used = new Set(slots.filter((v): v is number => v !== null));

  return (
    <div className="space-y-4">
      <div className="space-y-2 rounded-2xl border border-[#E6DFD0] bg-[#FAF6EE] p-4">
        <div className="text-xs font-bold text-[#506078]">
          1. Sắp xếp các từ vào đúng ô (bấm vào ô rồi chọn từ)
        </div>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {slots.map((tokenIdx, slotIdx) => (
            <button
              key={slotIdx}
              type="button"
              onClick={() => onSelectSlot(slotIdx)}
              className={`cursor-pointer rounded-xl border px-3 py-2.5 text-left transition ${
                selectedSlotIndex === slotIdx
                  ? "border-[#3C4BB4] bg-[#ECEEFB] ring-2 ring-[#C7CEF5]"
                  : "border-[#E6DFD0] bg-white"
              }`}
            >
              <div className="text-[10px] font-extrabold text-[#506078]">
                Ô {slotIdx + 1}
              </div>
              <div className="mt-0.5 font-jp text-sm font-bold text-[#1F2233]">
                {tokenIdx !== null ? tokens[tokenIdx] : "—"}
              </div>
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-[#506078]">
            2. Chọn từ cho ô đang chọn
          </span>
          <button
            type="button"
            onClick={onReset}
            className="cursor-pointer text-xs font-extrabold text-[#3C4BB4] hover:underline"
          >
            Xếp lại từ đầu
          </button>
        </div>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {tokens.map((token, idx) => {
            const disabled = used.has(idx);
            return (
              <button
                key={`${token}-${idx}`}
                type="button"
                disabled={disabled}
                onClick={() => onPlaceToken(idx)}
                className={`rounded-xl border px-3 py-2.5 text-left font-jp text-sm font-bold transition ${
                  disabled
                    ? "cursor-not-allowed border-[#E6DFD0] bg-[#FAF6EE] text-[#9AA5B4] line-through"
                    : "cursor-pointer border-[#E6DFD0] bg-white text-[#1F2233] hover:border-[#3C4BB4] hover:bg-[#ECEEFB]/60"
                }`}
              >
                <span className="mr-1.5 text-xs font-extrabold text-[#3C4BB4]">
                  {idx + 1}
                </span>
                {token}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}