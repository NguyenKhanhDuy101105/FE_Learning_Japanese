"use client";

import { useState } from "react";
import { FileEdit, Plus, Save, Trash2 } from "lucide-react";
import { jlptAdminService } from "@/services/jlpt-admin.service";
import type { JlptExamDetail } from "@/types/jlpt.types";

interface ExamContentEditorModalProps {
  examDetail: JlptExamDetail | null;
  onClose: () => void;
  onReload: (examId: number) => Promise<void>;
  onNotify: (msg: { type: "success" | "error"; text: string } | null) => void;
}

type AdminSection = JlptExamDetail["sections"][number];
type AdminMondai = AdminSection["mondais"][number];
type AdminStimulus = AdminMondai["stimuli"][number];
type AdminQuestion = AdminMondai["questions"][number];

interface QuestionDraft {
  prompt: string;
  option1: string;
  option2: string;
  option3: string;
  option4: string;
  correctIndex: number;
  points: number;
  explanation: string;
}

export function ExamContentEditorModal({
  examDetail,
  onClose,
  onReload,
  onNotify,
}: ExamContentEditorModalProps) {
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [sectionDrafts, setSectionDrafts] = useState<
    Record<number, { title: string; durationMinutes: number }>
  >(() => {
    if (!examDetail) return {};
    const map: Record<number, { title: string; durationMinutes: number }> = {};
    for (const s of examDetail.sections) {
      map[s.id] = {
        title: s.title,
        durationMinutes: Math.max(1, Math.round(s.durationSeconds / 60)),
      };
    }
    return map;
  });

  const [newMondaiBySection, setNewMondaiBySection] = useState<
    Record<number, { mondaiCode: string; title: string; instruction: string }>
  >({});

  const [questionDrafts, setQuestionDrafts] = useState<
    Record<number, QuestionDraft>
  >({});

  if (!examDetail) return null;

  const runAction = async (
    key: string,
    successText: string,
    fn: () => Promise<unknown>,
  ) => {
    setBusyKey(key);
    onNotify(null);
    try {
      await fn();
      await onReload(examDetail.id);
      onNotify({ type: "success", text: successText });
    } catch (err) {
      onNotify({
        type: "error",
        text: err instanceof Error ? err.message : "Thao tác thất bại.",
      });
    } finally {
      setBusyKey(null);
    }
  };

  const getQuestionDraft = (q: AdminQuestion): QuestionDraft =>
    questionDrafts[q.id] ?? {
      prompt: q.prompt,
      option1: q.option1,
      option2: q.option2,
      option3: q.option3,
      option4: q.option4,
      correctIndex: q.correctIndex ?? 0,
      points: Number(q.points ?? 1) || 1,
      explanation: q.explanation ?? "",
    };

  const patchQuestionDraft = (
    q: AdminQuestion,
    patch: Partial<QuestionDraft>,
  ) => {
    setQuestionDrafts((prev) => ({
      ...prev,
      [q.id]: { ...getQuestionDraft(q), ...patch },
    }));
  };

  const handleSaveSection = (section: AdminSection) => {
    const draft = sectionDrafts[section.id] ?? {
      title: section.title,
      durationMinutes: Math.max(1, Math.round(section.durationSeconds / 60)),
    };
    return runAction(
      `sec-${section.id}`,
      `Đã cập nhật phần "${draft.title}".`,
      () =>
        jlptAdminService.updateSection(section.id, {
          title: draft.title.trim(),
          durationSeconds: Math.max(60, Math.round(draft.durationMinutes * 60)),
        }),
    );
  };

  const handleAddMondai = (section: AdminSection) => {
    const draft = newMondaiBySection[section.id] ?? {
      mondaiCode: `mondai_${section.mondais.length + 1}`,
      title: "",
      instruction: "",
    };
    return runAction(`add-m-${section.id}`, "Đã thêm Mondai mới.", () =>
      jlptAdminService.createMondai(section.id, {
        mondaiCode:
          draft.mondaiCode.trim() || `mondai_${section.mondais.length + 1}`,
        title: draft.title.trim() || `Mondai ${section.mondais.length + 1}`,
        instruction: draft.instruction.trim() || null,
        orderIndex: section.mondais.length + 1,
      }),
    );
  };

  const handleDeleteMondai = (mondai: AdminMondai) => {
    if (!window.confirm(`Xóa Mondai "${mondai.title}"?`)) return;
    return runAction(`del-m-${mondai.id}`, "Đã xóa Mondai.", () =>
      jlptAdminService.deleteMondai(mondai.id),
    );
  };

  const handleAddStimulus = (mondai: AdminMondai) =>
    runAction(`add-s-${mondai.id}`, "Đã thêm đoạn văn / audio.", () =>
      jlptAdminService.createStimulus(mondai.id, {
        title: `Đoạn ${mondai.stimuli.length + 1}`,
        passageText: "",
        audioUrl: "",
        imageUrl: "",
        transcript: "",
        orderIndex: mondai.stimuli.length + 1,
      }),
    );

  const handleSaveStimulus = (stim: AdminStimulus) =>
    runAction(`save-s-${stim.id}`, "Đã lưu đoạn văn / audio.", () =>
      jlptAdminService.updateStimulus(stim.id, {
        title: stim.title,
        passageText: stim.passageText,
        passageTextB: stim.passageTextB,
        audioUrl: stim.audioUrl,
        imageUrl: stim.imageUrl,
        transcript: stim.transcript ?? null,
      }),
    );

  const handleDeleteStimulus = (stim: AdminStimulus) =>
    runAction(`del-s-${stim.id}`, "Đã xóa đoạn văn / audio.", () =>
      jlptAdminService.deleteStimulus(stim.id),
    );

  const handleAddQuestion = (mondai: AdminMondai) => {
    const nextNumber = mondai.questions.length + 1;
    return runAction(`add-q-${mondai.id}`, `Đã thêm câu ${nextNumber}.`, () =>
      jlptAdminService.createQuestion(mondai.id, {
        stimulusGroupId: mondai.stimuli[0]?.id ?? null,
        questionNumber: nextNumber,
        prompt: "Nội dung câu hỏi mới",
        option1: "Đáp án 1",
        option2: "Đáp án 2",
        option3: "Đáp án 3",
        option4: "Đáp án 4",
        correctIndex: 0,
        points: 1,
        explanation: "",
      }),
    );
  };

  const handleSaveQuestion = (q: AdminQuestion) => {
    const draft = getQuestionDraft(q);
    return runAction(`save-q-${q.id}`, `Đã lưu câu ${q.questionNumber}.`, () =>
      jlptAdminService.updateQuestion(q.id, {
        prompt: draft.prompt.trim(),
        option1: draft.option1.trim(),
        option2: draft.option2.trim(),
        option3: draft.option3.trim(),
        option4: draft.option4.trim(),
        correctIndex: draft.correctIndex,
        points: Number(draft.points) || 1,
        explanation: draft.explanation.trim() || null,
      }),
    );
  };

  const handleDeleteQuestion = (q: AdminQuestion) => {
    if (!window.confirm(`Xóa câu ${q.questionNumber}?`)) return;
    return runAction(`del-q-${q.id}`, `Đã xóa câu ${q.questionNumber}.`, () =>
      jlptAdminService.deleteQuestion(q.id),
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4">
      <div className="flex max-h-[92vh] w-full max-w-5xl flex-col gap-4 overflow-hidden rounded-2xl border border-[#E6DFD0] bg-white p-5 shadow-2xl">
        <div className="flex items-center justify-between gap-3 border-b border-[#E6DFD0] pb-3">
          <div className="flex items-center gap-2">
            <FileEdit className="h-5 w-5 text-[#3C4BB4]" />
            <h3 className="text-base font-extrabold text-[#1F2233]">
              Chỉnh sửa nội dung: {examDetail.code} — {examDetail.title}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-lg border border-[#D8D0C0] px-3 py-1 text-xs font-bold text-[#506078] hover:text-[#1F2233]"
          >
            Đóng
          </button>
        </div>

        <div className="flex-1 space-y-5 overflow-y-auto pr-1">
          {examDetail.sections.map((section) => {
            const secDraft = sectionDrafts[section.id] ?? {
              title: section.title,
              durationMinutes: Math.max(
                1,
                Math.round(section.durationSeconds / 60),
              ),
            };
            const newM = newMondaiBySection[section.id] ?? {
              mondaiCode: `mondai_${section.mondais.length + 1}`,
              title: "",
              instruction: "",
            };

            return (
              <div
                key={section.id}
                className="space-y-3 rounded-2xl border border-[#DCE0FA] bg-[#FAF6EE]/50 p-4"
              >
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-md bg-[#ECEEFB] px-2 py-1 text-xs font-extrabold text-[#3C4BB4]">
                    {section.sectionKey}
                  </span>
                  <input
                    value={secDraft.title}
                    onChange={(e) =>
                      setSectionDrafts((prev) => ({
                        ...prev,
                        [section.id]: { ...secDraft, title: e.target.value },
                      }))
                    }
                    className="min-w-52 flex-1 rounded-lg border border-[#D8D0C0] bg-white px-3 py-1.5 text-sm font-bold"
                  />
                  <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#506078]">
                    <span>Phút:</span>
                    <input
                      type="number"
                      min={1}
                      value={secDraft.durationMinutes}
                      onChange={(e) =>
                        setSectionDrafts((prev) => ({
                          ...prev,
                          [section.id]: {
                            ...secDraft,
                            durationMinutes: Number(e.target.value) || 1,
                          },
                        }))
                      }
                      className="w-20 rounded-lg border border-[#D8D0C0] bg-white px-2 py-1.5 text-sm"
                    />
                  </label>
                  <button
                    type="button"
                    disabled={busyKey === `sec-${section.id}`}
                    onClick={() => handleSaveSection(section)}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-[#232C73] px-3 py-1.5 text-xs font-bold text-white disabled:opacity-60"
                  >
                    <Save className="h-3.5 w-3.5" /> Lưu phần
                  </button>
                </div>

                {section.mondais.map((mondai) => (
                  <div
                    key={mondai.id}
                    className="space-y-3 rounded-xl border border-[#E6DFD0] bg-white p-3.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="text-sm font-extrabold text-[#1F2233]">
                        {mondai.mondaiCode} — {mondai.title}
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          disabled={busyKey === `add-s-${mondai.id}`}
                          onClick={() => handleAddStimulus(mondai)}
                          className="cursor-pointer rounded-lg bg-[#FAF6EE] px-2.5 py-1 text-xs font-bold text-[#506078] hover:bg-[#EFE8D8]"
                        >
                          + Đoạn văn/Audio
                        </button>
                        <button
                          type="button"
                          disabled={busyKey === `add-q-${mondai.id}`}
                          onClick={() => handleAddQuestion(mondai)}
                          className="cursor-pointer rounded-lg bg-[#ECEEFB] px-2.5 py-1 text-xs font-bold text-[#3C4BB4] hover:bg-[#DCE0FA]"
                        >
                          + Câu hỏi
                        </button>
                        <button
                          type="button"
                          disabled={busyKey === `del-m-${mondai.id}`}
                          onClick={() => handleDeleteMondai(mondai)}
                          className="inline-flex cursor-pointer items-center gap-1 rounded-lg px-2 py-1 text-xs font-bold text-[#C93A25] hover:bg-[#FDEBE7]"
                        >
                          <Trash2 className="h-3.5 w-3.5" /> Xóa Mondai
                        </button>
                      </div>
                    </div>

                    {mondai.stimuli.map((stim) => (
                      <div
                        key={stim.id}
                        className="space-y-2 rounded-lg border border-[#E6DFD0] bg-[#FAF6EE]/40 p-3 text-xs"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-[#506078]">
                            Stimulus #{stim.id}
                          </span>
                          <div className="flex gap-2">
                            <button
                              type="button"
                              onClick={() => handleSaveStimulus(stim)}
                              className="cursor-pointer rounded bg-[#2E7D5B] px-2.5 py-1 font-bold text-white"
                            >
                              Lưu đoạn
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteStimulus(stim)}
                              className="cursor-pointer rounded bg-[#FDEBE7] px-2.5 py-1 font-bold text-[#9E2A1B]"
                            >
                              Xóa
                            </button>
                          </div>
                        </div>
                        <p className="font-jp text-[#1F2233]">
                          {stim.passageText ||
                            stim.audioUrl ||
                            "(Chưa có nội dung)"}
                        </p>
                        {stim.transcript && (
                          <p className="text-[11px] text-[#506078]">
                            Transcript: {stim.transcript}
                          </p>
                        )}
                      </div>
                    ))}

                    <div className="space-y-2.5">
                      {mondai.questions.map((q) => {
                        const qDraft = getQuestionDraft(q);
                        return (
                          <div
                            key={q.id}
                            className="space-y-2 rounded-xl border border-[#E6DFD0] p-3"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-xs font-extrabold text-[#3C4BB4]">
                                Câu {q.questionNumber}
                              </span>
                              <div className="flex items-center gap-2">
                                <button
                                  type="button"
                                  disabled={busyKey === `save-q-${q.id}`}
                                  onClick={() => handleSaveQuestion(q)}
                                  className="cursor-pointer rounded-lg bg-[#2E7D5B] px-3 py-1 text-xs font-bold text-white disabled:opacity-60"
                                >
                                  Lưu câu
                                </button>
                                <button
                                  type="button"
                                  disabled={busyKey === `del-q-${q.id}`}
                                  onClick={() => handleDeleteQuestion(q)}
                                  className="cursor-pointer rounded-lg px-2 py-1 text-xs font-bold text-[#C93A25] hover:bg-[#FDEBE7]"
                                >
                                  Xóa
                                </button>
                              </div>
                            </div>

                            <textarea
                              value={qDraft.prompt}
                              onChange={(e) =>
                                patchQuestionDraft(q, {
                                  prompt: e.target.value,
                                })
                              }
                              rows={2}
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
                                const isCorrect =
                                  qDraft.correctIndex === optIdx;
                                return (
                                  <label
                                    key={field}
                                    className={`flex items-center gap-2 rounded-lg border px-2.5 py-1.5 text-xs ${
                                      isCorrect
                                        ? "border-[#2E7D5B] bg-[#E6F4EC]/60"
                                        : "border-[#D8D0C0]"
                                    }`}
                                  >
                                    <input
                                      type="radio"
                                      name={`edit-correct-${q.id}`}
                                      checked={isCorrect}
                                      onChange={() =>
                                        patchQuestionDraft(q, {
                                          correctIndex: optIdx,
                                        })
                                      }
                                    />
                                    <span className="font-bold text-[#506078]">
                                      {optIdx + 1}.
                                    </span>
                                    <input
                                      value={qDraft[field]}
                                      onChange={(e) =>
                                        patchQuestionDraft(q, {
                                          [field]: e.target.value,
                                        })
                                      }
                                      className="w-full bg-transparent font-jp outline-none"
                                    />
                                  </label>
                                );
                              })}
                            </div>

                            <input
                              value={qDraft.explanation}
                              onChange={(e) =>
                                patchQuestionDraft(q, {
                                  explanation: e.target.value,
                                })
                              }
                              placeholder="Giải thích đáp án"
                              className="w-full rounded-lg border border-[#D8D0C0] px-2.5 py-1.5 text-xs"
                            />
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}

                <div className="grid grid-cols-1 gap-2 pt-1 sm:grid-cols-4">
                  <input
                    value={newM.mondaiCode}
                    onChange={(e) =>
                      setNewMondaiBySection((prev) => ({
                        ...prev,
                        [section.id]: { ...newM, mondaiCode: e.target.value },
                      }))
                    }
                    placeholder="Mã Mondai mới"
                    className="rounded-lg border border-[#D8D0C0] bg-white px-2.5 py-1.5 text-xs"
                  />
                  <input
                    value={newM.title}
                    onChange={(e) =>
                      setNewMondaiBySection((prev) => ({
                        ...prev,
                        [section.id]: { ...newM, title: e.target.value },
                      }))
                    }
                    placeholder="Tiêu đề Mondai mới"
                    className="rounded-lg border border-[#D8D0C0] bg-white px-2.5 py-1.5 text-xs sm:col-span-2"
                  />
                  <button
                    type="button"
                    disabled={busyKey === `add-m-${section.id}`}
                    onClick={() => handleAddMondai(section)}
                    className="inline-flex cursor-pointer items-center justify-center gap-1 rounded-lg bg-[#3C4BB4] px-3 py-1.5 text-xs font-bold text-white disabled:opacity-60"
                  >
                    <Plus className="h-3.5 w-3.5" /> Thêm Mondai
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
