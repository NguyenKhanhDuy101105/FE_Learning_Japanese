"use client";

import React from "react";

interface RubyTextProps {
  text: string;
  showFurigana?: boolean;
  className?: string;
}

/** Chuyển chuỗi có chứa Kanji[hiragana] thành chuỗi thuần để đọc TTS */
export function stripFuriganaSyntax(text: string): string {
  return text.replace(/\[([^\]]+)\]/g, "");
}

export function RubyText({
  text,
  showFurigana = true,
  className = "",
}: RubyTextProps) {
  if (!text) return null;

  // Khớp cụm chữ Kanji/chữ liền trước dấu [...]
  const regex = /([\u4E00-\u9FAF\u3400-\u4DBF々ヶ]+)\[([^\]]+)\]/g;
  const nodes: React.ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(
        <span key={`t-${lastIndex}`}>
          {text.slice(lastIndex, match.index)}
        </span>,
      );
    }

    const kanji = match[1];
    const reading = match[2];

    nodes.push(
      <ruby key={`r-${match.index}`} className="mx-0.5">
        {kanji}
        {showFurigana && (
          <rt className="text-[10px] font-bold text-[#3C4BB4] select-none tracking-tight">
            {reading}
          </rt>
        )}
      </ruby>,
    );

    lastIndex = regex.lastIndex;
  }

  if (lastIndex < text.length) {
    nodes.push(<span key={`t-${lastIndex}`}>{text.slice(lastIndex)}</span>);
  }

  return <span className={`leading-loose ${className}`}>{nodes}</span>;
}
