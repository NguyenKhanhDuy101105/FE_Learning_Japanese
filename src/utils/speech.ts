"use client";

const VOICE_STORAGE_KEY = "cungduy_ja_voice_uri";
const MUTE_STORAGE_KEY = "cungduy_ja_voice_muted";
export const VOICE_MUTE_EVENT = "cungduy:voice-mute-changed";

export type VoiceAvatarId =
  | "nanami"
  | "ayumi"
  | "haruka"
  | "sayaka"
  | "keita"
  | "ichiro"
  | "google"
  | "default_f"
  | "default_m";

export interface JapaneseVoiceOption {
  voiceURI: string;
  name: string;
  label: string;
  genderHint: "Nữ" | "Nam";
  avatarId: VoiceAvatarId;
}

type PreviewableUtterance = SpeechSynthesisUtterance & {
  __isPreview?: boolean;
};

function formatVoiceLabel(voice: SpeechSynthesisVoice): {
  label: string;
  genderHint: "Nữ" | "Nam";
  avatarId: VoiceAvatarId;
} {
  const raw = voice.name;

  if (raw.includes("Nanami")) {
    return { label: "Nanami (Tự nhiên)", genderHint: "Nữ", avatarId: "nanami" };
  }
  if (raw.includes("Ayumi")) {
    return { label: "Ayumi (Nhẹ nhàng)", genderHint: "Nữ", avatarId: "ayumi" };
  }
  if (raw.includes("Haruka")) {
    return { label: "Haruka (Rõ ràng)", genderHint: "Nữ", avatarId: "haruka" };
  }
  if (raw.includes("Sayaka")) {
    return {
      label: "Sayaka (Trẻ trung)",
      genderHint: "Nữ",
      avatarId: "sayaka",
    };
  }
  if (raw.includes("Keita")) {
    return { label: "Keita (Trầm ấm)", genderHint: "Nam", avatarId: "keita" };
  }
  if (raw.includes("Ichiro")) {
    return {
      label: "Ichiro (Chuẩn mực)",
      genderHint: "Nam",
      avatarId: "ichiro",
    };
  }
  if (raw.includes("Kyoko")) {
    return { label: "Kyoko (Nhẹ nhàng)", genderHint: "Nữ", avatarId: "ayumi" };
  }
  if (raw.includes("Otoya")) {
    return { label: "Otoya (Điềm đạm)", genderHint: "Nam", avatarId: "keita" };
  }
  if (raw.includes("Google")) {
    return { label: "Google 日本語", genderHint: "Nữ", avatarId: "google" };
  }

  const isMale = /male|ichiro|keita|otoya|takumi|daichi/i.test(raw);
  const cleanName = raw
    .replace(/Microsoft|Online|\(Natural\)|Japanese|\(Japan\)/gi, "")
    .replace(/[-–—]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  return {
    label: cleanName || raw,
    genderHint: isMale ? "Nam" : "Nữ",
    avatarId: isMale ? "default_m" : "default_f",
  };
}

export function getJapaneseVoices(): JapaneseVoiceOption[] {
  if (typeof window === "undefined" || !("speechSynthesis" in window))
    return [];

  const voices = window.speechSynthesis.getVoices();
  const jaVoices = voices.filter((v) => v.lang.toLowerCase().startsWith("ja"));

  return jaVoices.map((v) => {
    const { label, genderHint, avatarId } = formatVoiceLabel(v);
    return {
      voiceURI: v.voiceURI,
      name: v.name,
      label,
      genderHint,
      avatarId,
    };
  });
}

export function getSavedVoiceURI(): string {
  if (typeof window === "undefined") return "";
  return localStorage.getItem(VOICE_STORAGE_KEY) || "";
}

export function saveVoiceURI(voiceURI: string) {
  if (typeof window === "undefined") return;
  localStorage.setItem(VOICE_STORAGE_KEY, voiceURI);
}

export function getVoiceMuted(): boolean {
  if (typeof window === "undefined") return false;
  return localStorage.getItem(MUTE_STORAGE_KEY) === "true";
}

export function setVoiceMuted(muted: boolean): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(MUTE_STORAGE_KEY, String(muted));

  if (muted && "speechSynthesis" in window) {
    window.speechSynthesis.cancel();
  }

  window.dispatchEvent(
    new CustomEvent(VOICE_MUTE_EVENT, { detail: { muted } }),
  );
}

export function resolveSelectedVoice(): SpeechSynthesisVoice | null {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) {
    return null;
  }
  const voices = window.speechSynthesis.getVoices();
  const jaVoices = voices.filter((v) => v.lang.toLowerCase().startsWith("ja"));
  if (jaVoices.length === 0) return null;

  const savedURI = getSavedVoiceURI();
  if (savedURI) {
    const matched = jaVoices.find((v) => v.voiceURI === savedURI);
    if (matched) return matched;
  }

  return (
    jaVoices.find((v) => v.name.includes("Nanami")) ||
    jaVoices.find((v) => v.name.includes("Google")) ||
    jaVoices[0]
  );
}

let isPatched = false;
export function installGlobalVoiceInterceptor() {
  if (
    typeof window === "undefined" ||
    !("speechSynthesis" in window) ||
    isPatched
  ) {
    return;
  }

  const synth = window.speechSynthesis;
  const originalSpeak = synth.speak.bind(synth);

  synth.speak = (utterance: SpeechSynthesisUtterance) => {
    const isPreview = Boolean((utterance as PreviewableUtterance).__isPreview);

    if (getVoiceMuted() && !isPreview) {
      synth.cancel();
      return;
    }

    if (!utterance.lang || utterance.lang.toLowerCase().startsWith("ja")) {
      if (!isPreview) {
        const voice = resolveSelectedVoice();
        if (voice) {
          utterance.voice = voice;
          utterance.lang = voice.lang;
        }
      }
    }
    originalSpeak(utterance);
  };

  isPatched = true;
}

export function speakJapaneseText(
  text: string,
  options?: { rate?: number; previewVoiceURI?: string; onEnd?: () => void },
) {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return;

  const isPreview = Boolean(options?.previewVoiceURI);
  if (getVoiceMuted() && !isPreview) {
    options?.onEnd?.();
    return;
  }

  window.speechSynthesis.cancel();
  const utter = new SpeechSynthesisUtterance(text) as PreviewableUtterance;
  utter.__isPreview = isPreview;
  utter.lang = "ja-JP";

  if (options?.rate) utter.rate = options.rate;
  if (options?.onEnd) {
    utter.onend = options.onEnd;
    utter.onerror = options.onEnd;
  }

  if (options?.previewVoiceURI) {
    const target = window.speechSynthesis
      .getVoices()
      .find((v) => v.voiceURI === options.previewVoiceURI);
    if (target) utter.voice = target;
  }

  window.speechSynthesis.speak(utter);
}
