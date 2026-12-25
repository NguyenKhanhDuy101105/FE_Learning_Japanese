"use client";

import { useState } from "react";
import { FileJson, Plus, Trash2 } from "lucide-react";
import type {
  ImportJlptContentPayload,
  ImportMondaiPayload,
  ImportQuestionPayload,
  JlptExamSummary,
  JlptSectionKey,
} from "@/types/jlpt.types";
import { SAMPLE_N5_IMPORT_JSON } from "./constants";

interface ImportJsonModalProps {
  exam: JlptExamSummary | null;
  importing: boolean;
  onClose: () => void;
  onImport: (
    examId: number,
    payload: ImportJlptContentPayload,
  ) => Promise<void>;
}

const SECTION_OPTIONS: { value: JlptSectionKey; label: string }[] = [
  { value: "vocab", label: "Từ vựng (vocab)" },
  { value: "grammar", label: "Ngữ pháp (grammar)" },
  { value: "reading", label: "Đọc hiểu (reading)" },
  { value: "grammar_reading", label: "Ngữ pháp & Đọc (grammar_reading)" },
  { value: "language_reading", label: "Ngôn ngữ & Đọc (language_reading)" },
  { value: "listening", label: "Nghe hiểu (listening)" },
];

function createEmptyQuestion(questionNumber: number): ImportQuestionPayload {
  return {
    stimulusGroupIndex: null,
    questionNumber,
    prompt: "",
    option1: "",
    option2: "",
    option3: "",
    option4: "",
    correctIndex: 0,
    points: 1,
    explanation: "",
  };
}

function createEmptyMondai(orderIndex: number): ImportMondaiPayload {
  return {
    sectionKey: "vocab",
    mondaiCode: `mondai_${orderIndex}`,
    title: "",
    instruction: "",
    orderIndex,
    stimuli: [],
    questions: [createEmptyQuestion(1)],
  };
}

export function ImportJsonModal({
  exam,
  importing,
  onClose,
  onImport,
}: ImportJsonModalProps) {
  const [mode, setMode] = useState<"builder" | "json">("builder");
  const [replaceExisting, setReplaceExisting] = useState(true);
  const [mondais, setMondais] = useState<ImportMondaiPayload[]>(() => [
    createEmptyMondai(1),
  ]);
  const [jsonText, setJsonText] = useState(SAMPLE_N5_IMPORT_JSON);
  const [error, setError] = useState<string | null>(null);

  if (!exam) return null;

  const addMondai = () => {
    setMondais((prev) => [...prev, createEmptyMondai(prev.length + 1)]);
  };

  const removeMondai = (mIdx: number) => {
    setMondais((prev) =>
      prev.length <= 1
        ? prev
        : prev
            .filter((_, i) => i !== mIdx)
            .map((m, i) => ({ ...m, orderIndex: i + 1 })),
    );
  };

  const updateMondai = (mIdx: number, patch: Partial<ImportMondaiPayload>) => {
    setMondais((prev) =>
      prev.map((m, i) => (i === mIdx ? { ...m, ...patch } : m)),
    );
  };

  const addQuestion = (mIdx: number) => {
    setMondais((prev) =>
      prev.map((m, i) => {
        if (i !== mIdx) return m;
        return {
          ...m,
          questions: [
            ...m.questions,
            createEmptyQuestion(m.questions.length + 1),
          ],
        };
      }),
    );
  };

  const removeQuestion = (mIdx: number, qIdx: number) => {
    setMondais((prev) =>
      prev.map((m, i) => {
        if (i !== mIdx || m.questions.length <= 1) return m;
        const nextQuestions = m.questions
          .filter((_, qi) => qi !== qIdx)
          .map((q, qi) => ({ ...q, questionNumber: qi + 1 }));
        return { ...m, questions: nextQuestions };
      }),
    );
  };

  const updateQuestion = (
    mIdx: number,
    qIdx: number,
    patch: Partial<ImportQuestionPayload>,
  ) => {
    setMondais((prev) =>
      prev.map((m, i) => {
        if (i !== mIdx) return m;
        const nextQuestions = m.questions.map((q, qi) =>
          qi === qIdx ? { ...q, ...patch } : q,
        );
        return { ...m, questions: nextQuestions };
      }),
    );
  };

  const toggleStimulus = (mIdx: number, enabled: boolean) => {
    setMondais((prev) =>
      prev.map((m, i) => {
        if (i !== mIdx) return m;
        return {
          ...m,
          stimuli: enabled
            ? [
                {
                  title: "",
                  passageText: "",
                  audioUrl: "",
                  imageUrl: "",
                  transcript: "",
                  orderIndex: 1,
                },
              ]
            : [],
        };
      }),
    );
  };

  const updateStimulus = (
    mIdx: number,
    patch: {
      title?: string;
      passageText?: string;
      audioUrl?: string;
      imageUrl?: string;
      transcript?: string;
    },
  ) => {
    setMondais((prev) =>
      prev.map((m, i) => {
        if (i !== mIdx) return m;
        const current = m.stimuli?.[0] ?? { orderIndex: 1 };
        return {
          ...m,
          stimuli: [{ ...current, ...patch, orderIndex: 1 }],
        };
      }),
    );
  };

  const buildPayloadFromBuilder = (): ImportJlptContentPayload => {
    const normalizedMondais = mondais.map((m, mIdx) => {
      const hasStimulus = (m.stimuli?.length ?? 0) > 0;
      const normalizedQuestions = m.questions.map((q, qIdx) => ({
        stimulusGroupIndex: hasStimulus ? 0 : null,
        questionNumber: Number(q.questionNumber) || qIdx + 1,
        prompt: q.prompt.trim(),
        option1: q.option1.trim(),
        option2: q.option2.trim(),
        option3: q.option3.trim(),
        option4: q.option4.trim(),
        correctIndex: q.correctIndex,
        points: Number(q.points) || 1,
        explanation: q.explanation?.trim() ? q.explanation.trim() : null,
      }));

      return {
        sectionKey: m.sectionKey,
        mondaiCode: m.mondaiCode.trim() || `mondai_${mIdx + 1}`,
        title: m.title.trim() || `Mondai ${mIdx + 1}`,
        instruction: m.instruction?.trim() ? m.instruction.trim() : null,
        orderIndex: mIdx + 1,
        stimuli: hasStimulus ? m.stimuli : [],
        questions: normalizedQuestions,
      };
    });

    return {
      replaceExisting,
      mondais: normalizedMondais,
    };
  };

  const validateBuilderPayload = (
    payload: ImportJlptContentPayload,
  ): string | null => {
    for (let mIdx = 0; mIdx < payload.mondais.length; mIdx++) {
      const m = payload.mondais[mIdx];
      if (!m.questions.length) {
        return `Mondai ${mIdx + 1} cần ít nhất 1 câu hỏi.`;
      }
      for (let qIdx = 0; qIdx < m.questions.length; qIdx++) {
        const q = m.questions[qIdx];
        if (!q.prompt) {
          return `Mondai ${mIdx + 1} - Câu ${q.questionNumber} chưa nhập nội dung câu hỏi.`;
        }
        if (!q.option1 || !q.option2 || !q.option3 || !q.option4) {
          return `Mondai ${mIdx + 1} - Câu ${q.questionNumber} cần nhập đủ 4 đáp án.`;
        }
      }
    }
    return null;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    try {
      if (mode === "json") {
        const parsed = JSON.parse(jsonText) as ImportJlptContentPayload;
        if (!Array.isArray(parsed.mondais)) {
          setError("JSON phải chứa mảng mondais.");
          return;
        }
        await onImport(exam.id, parsed);
        return;
      }

      const payload = buildPayloadFromBuilder();
      const validationError = validateBuilderPayload(payload);
      if (validationError) {
        setError(validationError);
        return;
      }
      await onImport(exam.id, payload);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Dữ liệu không hợp lệ.");
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <form
        onSubmit={handleSubmit}
        className="flex max-h-[90vh] w-full max-w-4xl flex-col gap-4 overflow-hidden rounded-2xl border border-[#E6DFD0] bg-white p-5 shadow-2xl"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <FileJson className="h-5 w-5 text-[#3C4BB4]" />
            <h3 className="text-base font-extrabold text-[#1F2233]">
              Soạn &amp; Import nội dung cho {exam.code} ({exam.level})
            </h3>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setMode("builder")}
              className={`cursor-pointer rounded-lg px-3 py-1.5 text-xs font-bold ${
                mode === "builder"
                  ? "bg-[#3C4BB4] text-white"
                  : "bg-[#FAF6EE] text-[#506078]"
              }`}
            >
              Soạn trực quan
            </button>
            <button
              type="button"
              onClick={() => {
                setJsonText(JSON.stringify(buildPayloadFromBuilder(), null, 2));
                setMode("json");
              }}
              className={`cursor-pointer rounded-lg px-3 py-1.5 text-xs font-bold ${
                mode === "json"
                  ? "bg-[#3C4BB4] text-white"
                  : "bg-[#FAF6EE] text-[#506078]"
              }`}
            >
              JSON nâng cao
            </button>
            <button
              type="button"
              onClick={onClose}
              className="cursor-pointer px-2 text-xs font-bold text-[#506078] hover:text-[#1F2233]"
            >
              Đóng
            </button>
          </div>
        </div>

        <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#506078]">
          <input
            type="checkbox"
            checked={replaceExisting}
            onChange={(e) => setReplaceExisting(e.target.checked)}
            className="rounded border-[#D8D0C0]"
          />
          Ghi đè nội dung Mondai/câu hỏi hiện có của đề này
        </label>

        {error && (
          <div className="rounded-xl border border-[#F4C2B8] bg-[#FDEBE7] px-3 py-2 text-xs font-semibold text-[#9E2A1B]">
            {error}
          </div>
        )}

        <div className="flex-1 space-y-4 overflow-y-auto pr-1">
          {mode === "json" ? (
            <textarea
              value={jsonText}
              onChange={(e) => setJsonText(e.target.value)}
              rows={18}
              spellCheck={false}
              className="w-full rounded-xl border border-[#D8D0C0] bg-[#FAF6EE]/50 p-3 font-mono text-xs outline-none focus:border-[#3C4BB4]"
            />
          ) : (
            <>
              {mondais.map((m, mIdx) => {
                const stim = m.stimuli?.[0];
                const hasStimulus = Boolean(stim);
                return (
                  <div
                    key={mIdx}
                    className="space-y-3 rounded-2xl border border-[#E6DFD0] bg-[#FAF6EE]/40 p-4"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-extrabold text-[#1F2233]">
                        Mondai {mIdx + 1}
                      </span>
                      <div className="flex items-center gap-3">
                        <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#506078]">
                          <input
                            type="checkbox"
                            checked={hasStimulus}
                            onChange={(e) =>
                              toggleStimulus(mIdx, e.target.checked)
                            }
                          />
                          Đoạn văn / Audio
                        </label>
                        {mondais.length > 1 && (
                          <button
                            type="button"
                            onClick={() => removeMondai(mIdx)}
                            className="inline-flex cursor-pointer items-center gap-1 text-xs font-bold text-[#C93A25]"
                          >
                            <Trash2 className="h-3.5 w-3.5" /> Xóa Mondai
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                      <select
                        value={m.sectionKey}
                        onChange={(e) =>
                          updateMondai(mIdx, {
                            sectionKey: e.target.value as JlptSectionKey,
                          })
                        }
                        className="rounded-xl border border-[#D8D0C0] bg-white px-3 py-2 text-xs font-semibold"
                      >
                        {SECTION_OPTIONS.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                      <input
                        value={m.mondaiCode}
                        onChange={(e) =>
                          updateMondai(mIdx, { mondaiCode: e.target.value })
                        }
                        placeholder="Mã Mondai (VD: mondai_1)"
                        className="rounded-xl border border-[#D8D0C0] bg-white px-3 py-2 text-xs font-semibold"
                      />
                      <input
                        value={m.title}
                        onChange={(e) =>
                          updateMondai(mIdx, { title: e.target.value })
                        }
                        placeholder="Tiêu đề Mondai (VD: Cách đọc Kanji)"
                        className="rounded-xl border border-[#D8D0C0] bg-white px-3 py-2 text-xs font-semibold"
                      />
                    </div>

                    <input
                      value={m.instruction ?? ""}
                      onChange={(e) =>
                        updateMondai(mIdx, { instruction: e.target.value })
                      }
                      placeholder="Hướng dẫn làm bài (tùy chọn)"
                      className="w-full rounded-xl border border-[#D8D0C0] bg-white px-3 py-2 text-xs font-jp"
                    />

                    {hasStimulus && (
                      <div className="grid grid-cols-1 gap-2 rounded-xl border border-[#E6DFD0] bg-white p-3 sm:grid-cols-2">
                        <textarea
                          value={stim?.passageText ?? ""}
                          onChange={(e) =>
                            updateStimulus(mIdx, {
                              passageText: e.target.value,
                            })
                          }
                          rows={2}
                          placeholder="Đoạn văn đọc hiểu (nếu có)"
                          className="rounded-lg border border-[#D8D0C0] p-2 font-jp text-xs sm:col-span-2"
                        />
                        <input
                          value={stim?.audioUrl ?? ""}
                          onChange={(e) =>
                            updateStimulus(mIdx, { audioUrl: e.target.value })
                          }
                          placeholder="Audio URL (nếu có)"
                          className="rounded-lg border border-[#D8D0C0] px-2.5 py-1.5 text-xs"
                        />
                        <input
                          value={stim?.imageUrl ?? ""}
                          onChange={(e) =>
                            updateStimulus(mIdx, { imageUrl: e.target.value })
                          }
                          placeholder="Image URL (nếu có)"
                          className="rounded-lg border border-[#D8D0C0] px-2.5 py-1.5 text-xs"
                        />
                        <textarea
                          value={stim?.transcript ?? ""}
                          onChange={(e) =>
                            updateStimulus(mIdx, { transcript: e.target.value })
                          }
                          rows={2}
                          placeholder="Transcript nghe hiểu (hiện sau khi nộp bài)"
                          className="rounded-lg border border-[#D8D0C0] p-2 font-jp text-xs sm:col-span-2"
                        />
                      </div>
                    )}

                    <div className="space-y-2.5">
                      {m.questions.map((q, qIdx) => (
                        <div
                          key={qIdx}
                          className="space-y-2 rounded-xl border border-[#E6DFD0] bg-white p-3"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                              <span className="text-xs font-extrabold text-[#3C4BB4]">
                                Câu {q.questionNumber}
                              </span>
                              <label className="inline-flex items-center gap-1 text-xs text-[#506078]">
                                Điểm:
                                <input
                                  type="number"
                                  min={0.5}
                                  step={0.5}
                                  value={q.points ?? 1}
                                  onChange={(e) =>
                                    updateQuestion(mIdx, qIdx, {
                                      points: Number(e.target.value) || 1,
                                    })
                                  }
                                  className="w-16 rounded border border-[#D8D0C0] px-1.5 py-0.5 text-xs"
                                />
                              </label>
                            </div>
                            {m.questions.length > 1 && (
                              <button
                                type="button"
                                onClick={() => removeQuestion(mIdx, qIdx)}
                                className="cursor-pointer text-xs font-bold text-[#C93A25]"
                              >
                                Xóa câu
                              </button>
                            )}
                          </div>

                          <textarea
                            value={q.prompt}
                            onChange={(e) =>
                              updateQuestion(mIdx, qIdx, {
                                prompt: e.target.value,
                              })
                            }
                            rows={2}
                            placeholder="Nội dung câu hỏi..."
                            className="w-full rounded-lg border border-[#D8D0C0] p-2 font-jp text-xs"
                          />

                          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                            {(
                              [
                                ["option1", 0],
                                ["option2", 1],
                                ["option3", 2],
                                ["option4", 3],
                              ] as const
                            ).map(([field, optIdx]) => {
                              const isCorrect = q.correctIndex === optIdx;
                              return (
                                <label
                                  key={field}
                                  className={`flex items-center gap-2 rounded-lg border px-2.5 py-1.5 text-xs ${
                                    isCorrect
                                      ? "border-[#2E7D5B] bg-[#E6F4EC]/50"
                                      : "border-[#D8D0C0] bg-white"
                                  }`}
                                >
                                  <input
                                    type="radio"
                                    name={`correct-${mIdx}-${qIdx}`}
                                    checked={isCorrect}
                                    onChange={() =>
                                      updateQuestion(mIdx, qIdx, {
                                        correctIndex: optIdx,
                                      })
                                    }
                                    title="Chọn làm đáp án đúng"
                                  />
                                  <span className="font-bold text-[#506078]">
                                    {optIdx + 1}.
                                  </span>
                                  <input
                                    value={q[field]}
                                    onChange={(e) =>
                                      updateQuestion(mIdx, qIdx, {
                                        [field]: e.target.value,
                                      })
                                    }
                                    placeholder={`Đáp án ${optIdx + 1}`}
                                    className="w-full bg-transparent font-jp outline-none"
                                  />
                                </label>
                              );
                            })}
                          </div>

                          <input
                            value={q.explanation ?? ""}
                            onChange={(e) =>
                              updateQuestion(mIdx, qIdx, {
                                explanation: e.target.value,
                              })
                            }
                            placeholder="Giải thích đáp án (tùy chọn)"
                            className="w-full rounded-lg border border-[#D8D0C0] px-2.5 py-1.5 text-xs"
                          />
                        </div>
                      ))}

                      <button
                        type="button"
                        onClick={() => addQuestion(mIdx)}
                        className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-dashed border-[#3C4BB4] px-3 py-1.5 text-xs font-bold text-[#3C4BB4] hover:bg-[#ECEEFB]/50"
                      >
                        <Plus className="h-3.5 w-3.5" /> Thêm câu hỏi
                      </button>
                    </div>
                  </div>
                );
              })}

              <button
                type="button"
                onClick={addMondai}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#3C4BB4] px-3.5 py-2 text-xs font-extrabold text-[#3C4BB4] hover:bg-[#ECEEFB]/50"
              >
                <Plus className="h-4 w-4" /> Thêm Mondai mới
              </button>
            </>
          )}
        </div>

        <div className="flex items-center justify-end gap-2 border-t border-[#E6DFD0] pt-3">
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-xl border border-[#D8D0C0] px-4 py-2 text-sm font-bold text-[#506078]"
          >
            Hủy
          </button>
          <button
            type="submit"
            disabled={importing}
            className="cursor-pointer rounded-xl bg-[#2E7D5B] px-4 py-2 text-sm font-bold text-white hover:bg-[#246449] disabled:opacity-60"
          >
            {importing ? "Đang import..." : "Xác nhận import"}
          </button>
        </div>
      </form>
    </div>
  );
}
