"use client";

import { Keyboard } from "lucide-react";
import { VERB_FORMS } from "@/constants/verb-forms.constants";
import { VerbFormKey } from "@/types/verb.types";
import {
  INPUT_MODE_OPTIONS,
  JapaneseInputMode,
} from "@/features/verb-conjugation/ConjugationQuizCard";

interface ConjugationRulesPanelProps {
  targetForm: VerbFormKey;
  inputMode: JapaneseInputMode;
  onSelectInputMode: (mode: JapaneseInputMode) => void;
}

export function ConjugationRulesPanel({
  targetForm,
  inputMode,
  onSelectInputMode,
}: ConjugationRulesPanelProps) {
  const option = VERB_FORMS.find((f) => f.key === targetForm) ?? VERB_FORMS[0];

  return (
    <aside className="bg-white rounded-2xl border border-[#E6DFD0] shadow-2xs p-3.5 flex flex-col justify-between gap-3 h-full">
      <div className="space-y-2.5">
        <div className="flex items-center gap-2">
          <div
            className={`w-6 h-6 rounded-lg flex items-center justify-center font-extrabold text-[10px] ${option.badgeBg} ${option.badgeTextColor}`}
          >
            {option.badgeText}
          </div>
          <h2 className="text-sm font-extrabold text-[#1F2233]">
            Cách chia {option.label.toLowerCase()}
          </h2>
        </div>

        <div className="space-y-2">
          {option.rules.map((rule) => (
            <div
              key={rule.groupLabel}
              className={`rounded-xl border px-3 py-2 space-y-0.5 ${rule.bgClass}`}
            >
              <div className="flex items-center justify-between gap-2">
                <span
                  className={`text-[11px] font-extrabold tracking-wide ${rule.titleColor}`}
                >
                  {rule.groupLabel}
                </span>
                <span className="text-xs font-extrabold text-[#1F2233]">
                  {rule.example}
                </span>
              </div>
              <p className="text-[11.5px] text-[#506078] font-medium leading-snug">
                {rule.description}
              </p>
            </div>
          ))}
        </div>
      </div>

      <div className="pt-2.5 border-t border-[#E6DFD0] space-y-2">
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center gap-1.5 text-[11px] font-extrabold text-[#506078]">
            <Keyboard className="w-3.5 h-3.5 text-[#3C4BB4]" />
            <span>Chế độ bàn phím tiếng Nhật</span>
          </div>

          <div
            role="group"
            aria-label="Chế độ bàn phím tiếng Nhật"
            className="grid grid-cols-3 gap-1 rounded-xl bg-[#FAF6EE] border border-[#E6DFD0] p-1"
          >
            {INPUT_MODE_OPTIONS.map((opt) => {
              const active = inputMode === opt.key;
              return (
                <button
                  key={opt.key}
                  type="button"
                  onClick={() => onSelectInputMode(opt.key)}
                  className={`flex flex-col items-center justify-center py-1.5 px-1.5 rounded-lg text-[11px] font-extrabold transition cursor-pointer ${
                    active
                      ? "bg-[#3C4BB4] text-white shadow-2xs"
                      : "text-[#1F2233] hover:bg-white/80"
                  }`}
                >
                  <span>
                    {opt.prefix} {opt.label}
                  </span>
                  <span
                    className={`mt-0.5 px-1.5 py-0.2 rounded text-[9.5px] font-bold ${
                      active
                        ? "bg-white/20 text-white"
                        : "bg-[#E6DFD0]/75 text-[#506078]"
                    }`}
                  >
                    {opt.shortcut}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="w-full bg-[#FAF6EE] border border-[#E6DFD0] rounded-xl py-1.5 px-2.5 flex flex-wrap items-center justify-center gap-1 text-[11px] font-medium text-[#506078]">
          <span className="px-1.5 py-0.5 rounded bg-white border border-[#E6DFD0] font-bold text-[#3C4BB4]">
            Enter
          </span>
          <span>kiểm tra</span>
          <span>·</span>
          <span className="px-1.5 py-0.5 rounded bg-white border border-[#E6DFD0] font-bold text-[#3C4BB4]">
            Enter
          </span>
          <span>lần nữa để sang từ tiếp</span>
        </div>
      </div>
    </aside>
  );
}
