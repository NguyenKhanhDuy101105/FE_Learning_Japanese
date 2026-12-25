import { apiFetch } from "@/lib/api-client";
import type {
  LessonWordProgressResponse,
  SavedVocabularyItem,
  ToggleSavedVocabPayload,
  UpdateSavedVocabStatusPayload,
  UpdateWordProgressPayload,
  UpdateWordProgressResponse,
  UserProgressSummary,
} from "@/types/user.type";

export const userService = {
  // GET /me/saved-vocab — Lấy danh sách từ vựng đã lưu của người dùng
  getSavedVocab() {
    return apiFetch<{ total: number; items: SavedVocabularyItem[] }>(
      "/me/saved-vocab",
    );
  },

  // POST /me/saved-vocab/toggle — Thêm hoặc bỏ lưu một từ vựng
  toggleSavedVocab(payload: ToggleSavedVocabPayload) {
    return apiFetch<{
      saved: boolean;
      vocabKey?: string;
      item?: SavedVocabularyItem;
    }>("/me/saved-vocab/toggle", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  // PATCH /me/saved-vocab/status — Cập nhật trạng thái học của từ vựng đã lưu
  updateSavedVocabStatus(payload: UpdateSavedVocabStatusPayload) {
    return apiFetch<{ item: SavedVocabularyItem }>("/me/saved-vocab/status", {
      method: "PATCH",
      body: JSON.stringify(payload),
    });
  },

  // GET /me/progress — Lấy tổng quan tiến độ học tập
  getProgress() {
    return apiFetch<UserProgressSummary>("/me/progress");
  },

  // GET /me/lessons/:lesson/progress — Lấy tiến độ từ vựng theo từng bài
  getLessonProgress(lesson: number) {
    return apiFetch<LessonWordProgressResponse>(
      `/me/lessons/${lesson}/progress`,
    );
  },

  // PATCH /me/vocab-progress/:vocabularyId — Cập nhật trạng thái thuộc/chưa thuộc của từ
  updateWordProgress(vocabularyId: number, payload: UpdateWordProgressPayload) {
    return apiFetch<UpdateWordProgressResponse>(
      `/me/vocab-progress/${vocabularyId}`,
      {
        method: "PATCH",
        body: JSON.stringify(payload),
      },
    );
  },
};
