import { getSavedVoiceURI } from "@/utils/speech";

function resolveApiBase(): string {
  const raw =
    process.env.NEXT_PUBLIC_API_URL?.trim() ||
    "https://nihongo-api-s5rw.onrender.com/api";
  const normalized = raw.replace(/\/+$/, "");
  return normalized.endsWith("/api") ? normalized : `${normalized}/api`;
}

const API_BASE = resolveApiBase();

export interface BuildTtsUrlOptions {
  text: string;
  voice?: string;
  rate?: number;
}

// GET /tts — Tạo URL phát âm thanh TTS theo văn bản, giọng đọc và tốc độ
export function buildTtsAudioUrl({
  text,
  voice,
  rate = 1,
}: BuildTtsUrlOptions): string {
  const params = new URLSearchParams({
    text: text.trim(),
    voice: (voice ?? getSavedVoiceURI()) || "default",
    rate: String(rate),
  });
  return `${API_BASE}/tts?${params.toString()}`;
}
