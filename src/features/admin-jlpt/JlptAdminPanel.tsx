"use client";

import { useCallback, useEffect, useState } from "react";
import { jlptAdminService } from "@/services/jlpt-admin.service";
import type {
  CreateJlptExamPayload,
  ImportJlptContentPayload,
  JlptExamDetail,
  JlptExamSummary,
  JlptLevel,
} from "@/types/jlpt.types";
import { CreateExamForm } from "./CreateExamForm";
import { ExamsTable } from "./ExamsTable";
import { ImportJsonModal } from "./ImportJsonModal";
import { EditExamModal } from "./EditExamModal";
import { ExamContentEditorModal } from "./ExamContentEditorModal";

export function JlptAdminPanel() {
  const [filterLevel, setFilterLevel] = useState<JlptLevel | "ALL">("ALL");
  const [exams, setExams] = useState<JlptExamSummary[]>([]);
  const [loading, setLoading] = useState(false);
  const [creating, setCreating] = useState(false);
  const [importing, setImporting] = useState(false);
  const [importingExam, setImportingExam] = useState<JlptExamSummary | null>(
    null,
  );

  const [editingExam, setEditingExam] = useState<JlptExamSummary | null>(null);
  const [savingExamMeta, setSavingExamMeta] = useState(false);

  const [editorDetail, setEditorDetail] = useState<JlptExamDetail | null>(null);
  const [loadingEditor, setLoadingEditor] = useState(false);

  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const loadExams = useCallback(async () => {
    setLoading(true);
    try {
      const list = await jlptAdminService.listExams(filterLevel);
      setExams(Array.isArray(list) ? list : []);
    } catch (err) {
      setFeedback({
        type: "error",
        text:
          err instanceof Error ? err.message : "Không tải được danh sách đề.",
      });
    } finally {
      setLoading(false);
    }
  }, [filterLevel]);

  useEffect(() => {
    let cancelled = false;

    const fetchInitial = async () => {
      setLoading(true);
      try {
        const list = await jlptAdminService.listExams(filterLevel);
        if (!cancelled) {
          setExams(Array.isArray(list) ? list : []);
        }
      } catch (err) {
        if (!cancelled) {
          setFeedback({
            type: "error",
            text:
              err instanceof Error
                ? err.message
                : "Không tải được danh sách đề.",
          });
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    void fetchInitial();

    return () => {
      cancelled = true;
    };
  }, [filterLevel]);

  const handleCreate = async (payload: CreateJlptExamPayload) => {
    setCreating(true);
    setFeedback(null);
    try {
      await jlptAdminService.createExam(payload);
      setFeedback({
        type: "success",
        text: "Đã tạo đề JLPT và tự sinh các phần thi mặc định.",
      });
      await loadExams();
    } catch (err) {
      setFeedback({
        type: "error",
        text: err instanceof Error ? err.message : "Tạo đề thất bại.",
      });
    } finally {
      setCreating(false);
    }
  };

  const handleUpdateExamMeta = async (
    examId: number,
    payload: Partial<CreateJlptExamPayload> & { isPublished?: boolean },
  ) => {
    setSavingExamMeta(true);
    setFeedback(null);
    try {
      await jlptAdminService.updateExam(examId, payload);
      setFeedback({
        type: "success",
        text: "Đã cập nhật thông tin đề thi.",
      });
      setEditingExam(null);
      await loadExams();
    } catch (err) {
      setFeedback({
        type: "error",
        text: err instanceof Error ? err.message : "Cập nhật đề thất bại.",
      });
    } finally {
      setSavingExamMeta(false);
    }
  };

  const handleOpenEditor = async (exam: JlptExamSummary) => {
    setLoadingEditor(true);
    setFeedback(null);
    try {
      const detail = await jlptAdminService.getExamForAdmin(exam.id);
      setEditorDetail(detail);
    } catch (err) {
      setFeedback({
        type: "error",
        text:
          err instanceof Error
            ? err.message
            : "Không tải được nội dung chi tiết đề thi.",
      });
    } finally {
      setLoadingEditor(false);
    }
  };

  const handleReloadEditor = async (examId: number) => {
    const detail = await jlptAdminService.getExamForAdmin(examId);
    setEditorDetail(detail);
    await loadExams();
  };

  const handleImport = async (
    examId: number,
    payload: ImportJlptContentPayload,
  ) => {
    setImporting(true);
    setFeedback(null);
    try {
      const res = await jlptAdminService.importContent(examId, payload);
      setFeedback({
        type: "success",
        text: `Import xong: ${res.importedMondais} mondai, ${res.importedStimuli} stimulus, ${res.importedQuestions} câu hỏi.`,
      });
      setImportingExam(null);
      await loadExams();
    } catch (err) {
      setFeedback({
        type: "error",
        text: err instanceof Error ? err.message : "Import JSON thất bại.",
      });
    } finally {
      setImporting(false);
    }
  };

  const handleTogglePublish = async (exam: JlptExamSummary) => {
    setFeedback(null);
    try {
      await jlptAdminService.setPublish(exam.id, !exam.isPublished);
      setFeedback({
        type: "success",
        text: !exam.isPublished
          ? `Đã xuất bản đề ${exam.code}.`
          : `Đã ẩn đề ${exam.code}.`,
      });
      await loadExams();
    } catch (err) {
      setFeedback({
        type: "error",
        text: err instanceof Error ? err.message : "Cập nhật trạng thái lỗi.",
      });
    }
  };

  const handleDelete = async (exam: JlptExamSummary) => {
    if (!window.confirm(`Xóa đề ${exam.code} - ${exam.title}?`)) return;
    setFeedback(null);
    try {
      await jlptAdminService.deleteExam(exam.id);
      setFeedback({ type: "success", text: `Đã xóa đề ${exam.code}.` });
      await loadExams();
    } catch (err) {
      setFeedback({
        type: "error",
        text: err instanceof Error ? err.message : "Xóa đề thất bại.",
      });
    }
  };

  return (
    <div className="space-y-6">
      {feedback && (
        <div
          className={`rounded-xl px-4 py-3 text-sm font-medium border ${
            feedback.type === "success"
              ? "bg-[#E6F4EC] text-[#1E5B41] border-[#B8DFCA]"
              : "bg-[#FDEBE7] text-[#9E2A1B] border-[#F4C2B8]"
          }`}
        >
          {feedback.text}
        </div>
      )}

      {loadingEditor && (
        <div className="rounded-xl border border-[#DCE0FA] bg-[#ECEEFB] px-4 py-2.5 text-xs font-bold text-[#3C4BB4]">
          Đang tải nội dung chi tiết đề thi...
        </div>
      )}

      <CreateExamForm submitting={creating} onCreate={handleCreate} />

      <ExamsTable
        exams={exams}
        loading={loading}
        filterLevel={filterLevel}
        onFilterChange={setFilterLevel}
        onRefresh={loadExams}
        onOpenEditExam={setEditingExam}
        onOpenEditor={handleOpenEditor}
        onOpenImport={setImportingExam}
        onTogglePublish={handleTogglePublish}
        onDelete={handleDelete}
      />

      <EditExamModal
        exam={editingExam}
        saving={savingExamMeta}
        onClose={() => setEditingExam(null)}
        onSave={handleUpdateExamMeta}
      />

      <ExamContentEditorModal
        examDetail={editorDetail}
        onClose={() => setEditorDetail(null)}
        onReload={handleReloadEditor}
        onNotify={setFeedback}
      />

      <ImportJsonModal
        key={importingExam?.id ?? "closed"}
        exam={importingExam}
        importing={importing}
        onClose={() => setImportingExam(null)}
        onImport={handleImport}
      />
    </div>
  );
}
