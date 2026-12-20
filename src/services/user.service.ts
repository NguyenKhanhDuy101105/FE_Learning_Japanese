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
  getSavedVocab() {
    return apiFetch<{ total: number; items: SavedVocabularyItem[] }>(
      "/me/saved-vocab",
    );
  },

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

  updateSavedVocabStatus(payload: UpdateSavedVocabStatusPayload) {
    return apiFetch<{ item: SavedVocabularyItem }>("/me/saved-vocab/status", {
      method: "PATCH",
      body: JSON.stringify(payload),
    });
  },

  getProgress() {
    return apiFetch<UserProgressSummary>("/me/progress");
  },

  getLessonProgress(lesson: number) {
    return apiFetch<LessonWordProgressResponse>(
      `/me/lessons/${lesson}/progress`,
    );
  },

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
