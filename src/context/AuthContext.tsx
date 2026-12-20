"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { useRouter } from "next/navigation";
import { getStoredToken, setStoredToken } from "@/lib/api-client";
import { authService } from "@/services/auth.service";
import { userService } from "@/services/user.service";
import type { LoginPayload, UserProfile } from "@/types/auth.types";
import type {
  SavedVocabStatus,
  SavedVocabularyItem,
  ToggleSavedVocabPayload,
  UserProgressSummary,
} from "@/types/user.type";

interface AuthContextValue {
  user: UserProfile | null;
  loading: boolean;
  savedVocabs: SavedVocabularyItem[];
  savedVocabKeys: Set<string>;
  progress: UserProgressSummary;
  login: (payload: LoginPayload) => Promise<UserProfile>;
  logout: () => void;
  toggleSaveVocab: (payload: ToggleSavedVocabPayload) => Promise<boolean>;
  updateSavedVocabStatus: (
    vocabKey: string,
    status: SavedVocabStatus,
  ) => Promise<void>;
  refreshUserData: () => Promise<void>;
}

const DEFAULT_PROGRESS: UserProgressSummary = { N5: 0, N4: 0, lessons: [] };

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(() => Boolean(getStoredToken()));
  const [savedVocabs, setSavedVocabs] = useState<SavedVocabularyItem[]>([]);
  const [progress, setProgress] =
    useState<UserProgressSummary>(DEFAULT_PROGRESS);

  const loadPersonalData = useCallback(async () => {
    try {
      const [vocabRes, progressRes] = await Promise.all([
        userService.getSavedVocab(),
        userService.getProgress(),
      ]);
      setSavedVocabs(vocabRes.items);
      setProgress(progressRes);
    } catch {
      setSavedVocabs([]);
      setProgress(DEFAULT_PROGRESS);
    }
  }, []);

  useEffect(() => {
    const token = getStoredToken();
    if (!token) return;

    let cancelled = false;

    const initAuth = async () => {
      try {
        const { user: currentUser } = await authService.getMe();
        if (cancelled) return;
        setUser(currentUser);
        await loadPersonalData();
      } catch {
        if (cancelled) return;
        setStoredToken(null);
        setUser(null);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    void initAuth();

    return () => {
      cancelled = true;
    };
  }, [loadPersonalData]);

  const login = useCallback(
    async (payload: LoginPayload) => {
      const { token, user: loggedInUser } = await authService.login(payload);
      setStoredToken(token);
      setUser(loggedInUser);
      await loadPersonalData();
      return loggedInUser;
    },
    [loadPersonalData],
  );

  const logout = useCallback(() => {
    setStoredToken(null);
    setUser(null);
    setSavedVocabs([]);
    setProgress(DEFAULT_PROGRESS);
    router.push("/login");
  }, [router]);

  const toggleSaveVocab = useCallback(
    async (payload: ToggleSavedVocabPayload) => {
      if (!user) {
        router.push("/login");
        return false;
      }
      const res = await userService.toggleSavedVocab(payload);
      await loadPersonalData();
      return res.saved;
    },
    [user, router, loadPersonalData],
  );

  const updateSavedVocabStatus = useCallback(
    async (vocabKey: string, status: SavedVocabStatus) => {
      if (!user) {
        router.push("/login");
        return;
      }

      let previousStatus: SavedVocabStatus | undefined;

      setSavedVocabs((prev) =>
        prev.map((item) => {
          if (item.vocabKey === vocabKey) {
            previousStatus = item.status;
            return { ...item, status };
          }
          return item;
        }),
      );

      try {
        const [{ item: updatedItem }, progressRes] = await Promise.all([
          userService.updateSavedVocabStatus({ vocabKey, status }),
          userService.getProgress(),
        ]);
        setSavedVocabs((prev) =>
          prev.map((item) => (item.vocabKey === vocabKey ? updatedItem : item)),
        );
        setProgress(progressRes);
      } catch (err) {
        if (previousStatus) {
          setSavedVocabs((prev) =>
            prev.map((item) =>
              item.vocabKey === vocabKey
                ? { ...item, status: previousStatus! }
                : item,
            ),
          );
        }
        throw err;
      }
    },
    [user, router],
  );

  const savedVocabKeys = useMemo(
    () => new Set(savedVocabs.map((item) => item.vocabKey)),
    [savedVocabs],
  );

  const value = useMemo(
    () => ({
      user,
      loading,
      savedVocabs,
      savedVocabKeys,
      progress,
      login,
      logout,
      toggleSaveVocab,
      updateSavedVocabStatus,
      refreshUserData: loadPersonalData,
    }),
    [
      user,
      loading,
      savedVocabs,
      savedVocabKeys,
      progress,
      login,
      logout,
      toggleSaveVocab,
      updateSavedVocabStatus,
      loadPersonalData,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth phải được dùng bên trong AuthProvider.");
  return ctx;
}
