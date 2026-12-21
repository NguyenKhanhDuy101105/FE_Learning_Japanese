"use client";

const VOICE_STORAGE_KEY = "cungduy_ja_voice_uri";
const MUTE_STORAGE_KEY = "cungduy_ja_voice_muted";
export const VOICE_MUTE_EVENT = "cungduy:voice-mute-changed";
export const VOICE_LIST_EVENT = "cungduy:voice-list-changed";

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
  isFallback?: boolean;
}

type PreviewableUtterance = SpeechSynthesisUtterance & {
  __isPreview?: boolean;
};

const FALLBACK_VOICE_OPTION: JapaneseVoiceOption = {
  voiceURI: "__system_ja_default__",
  name: "System Japanese TTS",
  label: "Giọng hệ thống (ja-JP mặc định)",
  genderHint: "Nữ",
  avatarId: "default_f",
  isFallback: true,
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

function getRawVoices(): SpeechSynthesisVoice[] {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) {
    return [];
  }
  try {
    return window.speechSynthesis.getVoices() || [];
  } catch {
    return [];
  }
}

export function getJapaneseVoices(options?: {
  includeFallback?: boolean;
}): JapaneseVoiceOption[] {
  const includeFallback = options?.includeFallback ?? true;
  const voices = getRawVoices();
  const jaVoices = voices.filter((v) => v.lang.toLowerCase().startsWith("ja"));

  const mapped = jaVoices.map((v) => {
    const { label, genderHint, avatarId } = formatVoiceLabel(v);
    return {
      voiceURI: v.voiceURI || v.name,
      name: v.name,
      label,
      genderHint,
      avatarId,
    };
  });

  if (mapped.length > 0) return mapped;
  return includeFallback ? [FALLBACK_VOICE_OPTION] : [];
}

export function waitForVoices(
  timeoutMs = 1500,
): Promise<JapaneseVoiceOption[]> {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) {
    return Promise.resolve([FALLBACK_VOICE_OPTION]);
  }

  const immediate = getJapaneseVoices({ includeFallback: false });
  if (immediate.length > 0) {
    return Promise.resolve(immediate);
  }

  return new Promise((resolve) => {
    const synth = window.speechSynthesis;
    let settled = false;

    const finish = () => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      synth.removeEventListener("voiceschanged", onVoicesChanged);
      const list = getJapaneseVoices({ includeFallback: true });
      window.dispatchEvent(
        new CustomEvent(VOICE_LIST_EVENT, { detail: { voices: list } }),
      );
      resolve(list);
    };

    const onVoicesChanged = () => {
      const list = getJapaneseVoices({ includeFallback: false });
      if (list.length > 0) finish();
    };

    const timer = setTimeout(finish, timeoutMs);
    synth.addEventListener("voiceschanged", onVoicesChanged, { once: true });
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

export function resolveSelectedVoice(
  overrideURI?: string,
): SpeechSynthesisVoice | null {
  const jaVoices = getRawVoices().filter((v) =>
    v.lang.toLowerCase().startsWith("ja"),
  );
  if (jaVoices.length === 0) return null;

  const targetURI = (overrideURI ?? getSavedVoiceURI()).trim();
  if (targetURI && targetURI !== FALLBACK_VOICE_OPTION.voiceURI) {
    const matched = jaVoices.find(
      (v) => v.voiceURI === targetURI || v.name === targetURI,
    );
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

  synth.addEventListener("voiceschanged", () => {
    window.dispatchEvent(
      new CustomEvent(VOICE_LIST_EVENT, {
        detail: { voices: getJapaneseVoices({ includeFallback: true }) },
      }),
    );
  });

  synth.speak = (utterance: SpeechSynthesisUtterance) => {
    const isPreview = Boolean((utterance as PreviewableUtterance).__isPreview);

    if (getVoiceMuted() && !isPreview) {
      return;
    }

    if (!utterance.lang) {
      utterance.lang = "ja-JP";
    }

    if (utterance.lang.toLowerCase().startsWith("ja") && !isPreview) {
      const voice = resolveSelectedVoice();
      if (voice) {
        utterance.voice = voice;
        utterance.lang = voice.lang;
      }
    }

    try {
      if (synth.paused) synth.resume();
      originalSpeak(utterance);
    } catch {
      // Tránh crash trên một số bản Chrome mobile
    }
  };

  isPatched = true;
}

export function speakJapaneseText(
  text: string,
  options?: {
    rate?: number;
    previewVoiceURI?: string;
    onEnd?: () => void;
    onError?: (reason: string) => void;
  },
) {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) {
    options?.onError?.("Trình duyệt không hỗ trợ SpeechSynthesis.");
    options?.onEnd?.();
    return;
  }

  const cleanText = text.trim();
  if (!cleanText) {
    options?.onEnd?.();
    return;
  }

  const isPreview = Boolean(options?.previewVoiceURI);
  if (getVoiceMuted() && !isPreview) {
    options?.onEnd?.();
    return;
  }

  const synth = window.speechSynthesis;
  installGlobalVoiceInterceptor();

  const utter = new SpeechSynthesisUtterance(cleanText) as PreviewableUtterance;
  utter.__isPreview = isPreview;
  utter.lang = "ja-JP";
  if (options?.rate) utter.rate = options.rate;

  let finished = false;
  const done = () => {
    if (finished) return;
    finished = true;
    options?.onEnd?.();
  };

  utter.onend = done;
  utter.onerror = (event) => {
    if (event.error !== "interrupted" && event.error !== "canceled") {
      options?.onError?.(event.error || "Không phát được âm thanh.");
    }
    done();
  };

  const selectedVoice = resolveSelectedVoice(options?.previewVoiceURI);
  if (selectedVoice) {
    utter.voice = selectedVoice;
    utter.lang = selectedVoice.lang;
  }

  // Trên Android Chrome, cancel() sát speak() dễ làm mất lượt phát đầu tiên
  if (synth.speaking || synth.pending) {
    synth.cancel();
    setTimeout(() => {
      if (synth.paused) synth.resume();
      synth.speak(utter);
    }, 60);
  } else {
    if (synth.paused) synth.resume();
    synth.speak(utter);
  }
}
