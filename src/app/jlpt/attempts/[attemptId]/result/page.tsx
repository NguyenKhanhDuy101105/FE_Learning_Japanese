"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { jlptService } from "@/services/jlpt.service";
import type { JlptSubmitResult } from "@/types/jlpt.types";
import { AttemptResultView } from "@/features/jlpt";

export default function JlptAttemptResultPage() {
  const params = useParams<{ attemptId: string }>();
  const router = useRouter();
  const attemptId = Number(params.attemptId);

  const [result, setResult] = useState<JlptSubmitResult | null>(null);
  const [error, setError] = useState("");
  const [retrying, setRetrying] = useState(false);

  useEffect(() => {
    if (!Number.isFinite(attemptId) || attemptId <= 0) return;
    let cancelled = false;

    async function load() {
      try {
        const data = await jlptService.getAttemptResult(attemptId);
        if (!cancelled) {
          setResult(data);
          setError("");
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : "Không tải được kết quả bài thi.",
          );
        }
      }
    }

    void load();
    return () => {
      cancelled = true;
    };
  }, [attemptId]);

  const handleRetry = async () => {
    setRetrying(true);
    try {
      router.push("/jlpt");
    } finally {
      setRetrying(false);
    }
  };

  if (error) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-10 text-sm font-bold text-[#C93A25]">
        {error}
      </div>
    );
  }

  if (!result) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-10 text-sm font-bold text-[#506078]">
        Đang tải kết quả...
      </div>
    );
  }

  return (
    <AttemptResultView
      result={result}
      onRetry={() => void handleRetry()}
      retrying={retrying}
    />
  );
}
