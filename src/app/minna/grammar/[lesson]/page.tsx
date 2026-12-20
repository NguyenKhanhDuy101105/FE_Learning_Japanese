"use client";

import { Suspense, useEffect, useState, useMemo, useRef } from "react";
import { useParams } from "next/navigation";
import { Loader2 } from "lucide-react";
import { fetchGrammarLessonDetail } from "@/services/grammar.service";
import { GrammarLessonDetail } from "@/types/grammar.types";
import { GrammarLessonHeader } from "@/features/minna-grammar/GrammarLessonHeader";
import {
  GrammarPracticeTabs,
  GrammarTabKey,
} from "@/features/minna-grammar/GrammarPracticeTabs";
import { GrammarTheoryTab } from "@/features/minna-grammar/GrammarTheoryTab";
import { SentenceReorderTab } from "@/features/minna-grammar/SentenceReorderTab";
import { GrammarFreeInputTab } from "@/features/minna-grammar/GrammarFreeInputTab";

function GrammarLessonContent() {
  const params = useParams();
  const lessonNum = Number(params?.lesson || 1);
  const contentAnchorRef = useRef<HTMLDivElement | null>(null);

  const [fetchedResult, setFetchedResult] = useState<{
    lesson: number;
    data: GrammarLessonDetail | null;
  } | null>(null);
  const [tabState, setTabState] = useState<{
    lesson: number;
    tab: GrammarTabKey;
  }>({ lesson: lessonNum, tab: "THEORY" });
  const [showFurigana, setShowFurigana] = useState(true);

  useEffect(() => {
    let mounted = true;

    fetchGrammarLessonDetail(lessonNum)
      .then((res) => {
        if (mounted) {
          setFetchedResult({ lesson: lessonNum, data: res });
        }
      })
      .catch(() => {
        if (mounted) {
          setFetchedResult({ lesson: lessonNum, data: null });
        }
      });

    return () => {
      mounted = false;
    };
  }, [lessonNum]);

  const loading = fetchedResult?.lesson !== lessonNum;
  const data = loading ? null : fetchedResult.data;
  const activeTab: GrammarTabKey =
    tabState.lesson === lessonNum ? tabState.tab : "THEORY";

  const handleSelectTab = (tab: GrammarTabKey) => {
    setTabState({ lesson: lessonNum, tab });
    if (contentAnchorRef.current) {
      const top =
        contentAnchorRef.current.getBoundingClientRect().top +
        window.scrollY -
        125;
      if (window.scrollY > top) {
        window.scrollTo({ top: Math.max(0, top), behavior: "smooth" });
      }
    }
  };

  const exercisesByType = useMemo(() => {
    const list = data?.exercises || [];
    return {
      CUE_WRITING: list.filter((e) => e.type === "CUE_WRITING"),
      REORDER: list.filter((e) => e.type === "REORDER"),
      TRANSLATE_VI_JP: list.filter((e) => e.type === "TRANSLATE_VI_JP"),
      TRANSLATE_JP_VI: list.filter((e) => e.type === "TRANSLATE_JP_VI"),
    };
  }, [data]);

  const tabCounts: Record<GrammarTabKey, number> = useMemo(
    () => ({
      THEORY: data?.points.length ?? 0,
      CUE_WRITING: exercisesByType.CUE_WRITING.length,
      REORDER: exercisesByType.REORDER.length,
      TRANSLATE_VI_JP: exercisesByType.TRANSLATE_VI_JP.length,
      TRANSLATE_JP_VI: exercisesByType.TRANSLATE_JP_VI.length,
    }),
    [data, exercisesByType],
  );

  const cleanTitle = data?.title
    ? data.title.replace(/^Bài\s*\d+\s*:\s*/i, "")
    : `Bài ${lessonNum}`;

  return (
    <div className="max-w-6xl mx-auto space-y-3.5">
      <GrammarLessonHeader
        lessonNum={lessonNum}
        title={cleanTitle}
        showFurigana={showFurigana}
        onToggleFurigana={() => setShowFurigana((v) => !v)}
      />

      <GrammarPracticeTabs
        activeTab={activeTab}
        counts={tabCounts}
        onSelectTab={handleSelectTab}
      />

      <div ref={contentAnchorRef}>
        {loading ? (
          <div className="rounded-2xl sm:rounded-3xl bg-white border border-[#E6DFD0] p-14 flex items-center justify-center gap-2 text-sm font-bold text-[#506078]">
            <Loader2 className="w-5 h-5 animate-spin text-[#3C4BB4]" />
            <span>Đang tải dữ liệu Bài {lessonNum}...</span>
          </div>
        ) : !data ? (
          <div className="rounded-2xl sm:rounded-3xl bg-white border border-[#E6DFD0] p-10 text-center text-sm font-bold text-[#C93A25]">
            Không tải được dữ liệu bài học. Hãy kiểm tra kết nối backend.
          </div>
        ) : (
          <>
            {activeTab === "THEORY" && (
              <GrammarTheoryTab
                key={lessonNum}
                lesson={lessonNum}
                points={data.points}
                showFurigana={showFurigana}
              />
            )}

            {activeTab === "CUE_WRITING" && (
              <GrammarFreeInputTab
                key={`${lessonNum}-CUE_WRITING`}
                mode="CUE_WRITING"
                exercises={exercisesByType.CUE_WRITING}
                showFurigana={showFurigana}
              />
            )}

            {activeTab === "REORDER" && (
              <SentenceReorderTab
                key={lessonNum}
                exercises={exercisesByType.REORDER}
              />
            )}

            {activeTab === "TRANSLATE_VI_JP" && (
              <GrammarFreeInputTab
                key={`${lessonNum}-TRANSLATE_VI_JP`}
                mode="TRANSLATE_VI_JP"
                exercises={exercisesByType.TRANSLATE_VI_JP}
                showFurigana={showFurigana}
              />
            )}

            {activeTab === "TRANSLATE_JP_VI" && (
              <GrammarFreeInputTab
                key={`${lessonNum}-TRANSLATE_JP_VI`}
                mode="TRANSLATE_JP_VI"
                exercises={exercisesByType.TRANSLATE_JP_VI}
                showFurigana={showFurigana}
              />
            )}
          </>
        )}
      </div>
    </div>
  );
}

export default function GrammarLessonDetailPage() {
  return (
    <main className="min-h-screen bg-[#FAF6EE] bg-[radial-gradient(#E6DFD0_1px,transparent_1px)] bg-size-[20px_20px] py-4 sm:py-5 px-3.5 sm:px-6">
      <Suspense
        fallback={
          <div className="max-w-6xl mx-auto rounded-2xl sm:rounded-3xl bg-white border border-[#E6DFD0] p-14 flex items-center justify-center gap-2 text-sm font-bold text-[#506078]">
            <Loader2 className="w-5 h-5 animate-spin text-[#3C4BB4]" />
            <span>Đang tải bài học...</span>
          </div>
        }
      >
        <GrammarLessonContent />
      </Suspense>
    </main>
  );
}
