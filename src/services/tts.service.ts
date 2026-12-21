import { getSavedVoiceURI } from "@/utils/speech";

const RAW_API_BASE =
  process.env.NEXT_PUBLIC_API_URL ||
  "https://nihongo-api-s5rw.onrender.com/api";

const API_BASE = RAW_API_BASE.replace(/\/+$/, "");

export interface BuildTtsUrlOptions {
  text: string;
  voice?: string;
  rate?: number;
}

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
