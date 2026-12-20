"use client";

import { VERB_FORMS } from "@/constants/verb-forms.constants";
import { VerbFormKey } from "@/types/verb.types";

interface FormSelectorGridProps {
  targetForm: VerbFormKey;
  onSelect: (form: VerbFormKey) => void;
}

export function FormSelectorGrid({
  targetForm,
  onSelect,
}: FormSelectorGridProps) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 lg:grid-cols-7 gap-2">
      {VERB_FORMS.map((f) => {
        const isActive = targetForm === f.key;

        return (
          <button
            key={f.key}
            type="button"
            onClick={() => onSelect(f.key)}
            className={`flex items-center gap-2 px-2.5 py-2 rounded-xl border text-left transition-all cursor-pointer ${
              isActive
                ? "bg-[#ECEEFB]/60 border-[#3C4BB4] ring-2 ring-[#3C4BB4]/20 shadow-2xs"
                : "bg-white border-[#E6DFD0] hover:border-[#3C4BB4]/60 hover:shadow-2xs"
            }`}
          >
            <div
              className={`w-7 h-7 rounded-lg shrink-0 flex items-center justify-center font-extrabold text-[11px] ${f.badgeBg} ${f.badgeTextColor}`}
            >
              {f.badgeText}
            </div>
            <div className="min-w-0 flex-1">
              <div
                className={`text-xs font-extrabold leading-tight truncate ${
                  isActive ? "text-[#232C73]" : "text-[#1F2233]"
                }`}
              >
                {f.label}
              </div>
              <div className="text-[10px] font-medium text-[#506078]/80 leading-tight truncate">
                {f.jpLabel}
              </div>
            </div>
          </button>
        );
      })}
    </div>
  );
}
