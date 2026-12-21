"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Play, ChevronDown, Volume2, VolumeX, X } from "lucide-react";
import {
  getJapaneseVoices,
  getSavedVoiceURI,
  getVoiceMuted,
  installGlobalVoiceInterceptor,
  JapaneseVoiceOption,
  resolveSelectedVoice,
  saveVoiceURI,
  setVoiceMuted,
  VOICE_MUTE_EVENT,
  VoiceAvatarId,
} from "@/utils/speech";
import { useJapaneseAudio } from "@/hooks/useJapaneseAudio";

const PRESET_VOICES: JapaneseVoiceOption[] = [
  {
    voiceURI: "nanami",
    name: "Nanami",
    label: "Nanami (Tự nhiên)",
    genderHint: "Nữ",
    avatarId: "nanami",
  },
  {
    voiceURI: "ayumi",
    name: "Ayumi",
    label: "Ayumi (Nhẹ nhàng)",
    genderHint: "Nữ",
    avatarId: "ayumi",
  },
  {
    voiceURI: "haruka",
    name: "Haruka",
    label: "Haruka (Rõ ràng)",
    genderHint: "Nữ",
    avatarId: "haruka",
  },
  {
    voiceURI: "sayaka",
    name: "Sayaka",
    label: "Sayaka (Trẻ trung)",
    genderHint: "Nữ",
    avatarId: "sayaka",
  },
  {
    voiceURI: "keita",
    name: "Keita",
    label: "Keita (Trầm ấm)",
    genderHint: "Nam",
    avatarId: "keita",
  },
  {
    voiceURI: "ichiro",
    name: "Ichiro",
    label: "Ichiro (Chuẩn mực)",
    genderHint: "Nam",
    avatarId: "ichiro",
  },
  {
    voiceURI: "google",
    name: "Google 日本語",
    label: "Google 日本語",
    genderHint: "Nữ",
    avatarId: "google",
  },
];

function mergeVoiceOptions(
  detected: JapaneseVoiceOption[],
): JapaneseVoiceOption[] {
  const realVoices = detected.filter((v) => !v.isFallback);
  if (realVoices.length === 0) return PRESET_VOICES;

  const map = new Map<string, JapaneseVoiceOption>();
  for (const v of realVoices) {
    map.set(v.voiceURI, v);
  }
  for (const preset of PRESET_VOICES) {
    const exists = Array.from(map.values()).some(
      (v) =>
        v.voiceURI === preset.voiceURI ||
        v.name.toLowerCase().includes(preset.name.toLowerCase()),
    );
    if (!exists) {
      map.set(preset.voiceURI, preset);
    }
  }
  return Array.from(map.values());
}

function VoiceCharacterAvatar({
  avatarId,
  className = "w-9 h-9",
}: {
  avatarId: VoiceAvatarId;
  className?: string;
}) {
  const configs: Record<
    VoiceAvatarId,
    {
      bg: string;
      hair: string;
      shirt: string;
      isMale?: boolean;
      hasGlasses?: boolean;
      hasSakuraPin?: boolean;
      isTwinTail?: boolean;
    }
  > = {
    nanami: {
      bg: "#FDEAF1",
      hair: "#2D2A4A",
      shirt: "#CC3A6F",
      hasSakuraPin: true,
    },
    ayumi: {
      bg: "#F3E8FF",
      hair: "#4A354F",
      shirt: "#7E22CE",
      isTwinTail: true,
    },
    haruka: {
      bg: "#FFF1D6",
      hair: "#5C3A21",
      shirt: "#D97706",
      hasGlasses: true,
    },
    sayaka: {
      bg: "#FCE7F3",
      hair: "#3B2F4A",
      shirt: "#EC4899",
      hasSakuraPin: true,
      isTwinTail: true,
    },
    google: {
      bg: "#E4F1FB",
      hair: "#1E293B",
      shirt: "#2563EB",
      hasSakuraPin: true,
    },
    keita: {
      bg: "#ECEEFB",
      hair: "#1F2233",
      shirt: "#3C4BB4",
      isMale: true,
    },
    ichiro: {
      bg: "#E6F4EC",
      hair: "#27272A",
      shirt: "#2E7D5B",
      isMale: true,
      hasGlasses: true,
    },
    default_f: {
      bg: "#FDEAF1",
      hair: "#2D2A4A",
      shirt: "#CC3A6F",
    },
    default_m: {
      bg: "#ECEEFB",
      hair: "#1F2233",
      shirt: "#3C4BB4",
      isMale: true,
    },
  };

  const c = configs[avatarId] || configs.default_f;

  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`${className} rounded-full shrink-0 border border-black/5`}
      aria-hidden="true"
    >
      <circle cx="24" cy="24" r="24" fill={c.bg} />

      {!c.isMale && (
        <path
          d="M11 24C11 14 16.5 9 24 9C31.5 9 37 14 37 24V35C37 36.5 35.5 37 34 37H14C12.5 37 11 36.5 11 35V24Z"
          fill={c.hair}
        />
      )}

      {c.isTwinTail && (
        <>
          <circle cx="10.5" cy="23" r="4.2" fill={c.hair} />
          <circle cx="37.5" cy="23" r="4.2" fill={c.hair} />
        </>
      )}

      <path
        d="M11 45C12.5 38.5 17.5 35.5 24 35.5C30.5 35.5 35.5 38.5 37 45"
        fill={c.shirt}
      />
      <rect x="21" y="31" width="6" height="6" rx="2.5" fill="#FCD5B5" />

      <path
        d="M15 21C15 15.5 19 12 24 12C29 12 33 15.5 33 21V24C33 29.2 29 33 24 33C19 33 15 29.2 15 24V21Z"
        fill="#FFE2C8"
      />

      {c.isMale ? (
        <path
          d="M14 21C14 13.5 18.2 9.5 24.5 9.5C30.5 9.5 34 13.5 34 21C32.5 17.5 29.5 16 26.5 16.5C24 17 21.5 15.5 19 16.5C16.8 17.4 15.2 19 14 21Z"
          fill={c.hair}
        />
      ) : (
        <path
          d="M14.5 21.5C14.8 14.5 18.8 11 24 11C29.2 11 33.2 14.5 33.5 21.5C31.5 18 28.5 17 25.5 18.5C23 16.8 19.5 17.2 14.5 21.5Z"
          fill={c.hair}
        />
      )}

      <circle cx="20.2" cy="23.5" r="1.4" fill="#1F2233" />
      <circle cx="27.8" cy="23.5" r="1.4" fill="#1F2233" />
      <ellipse
        cx="18.2"
        cy="26.2"
        rx="1.8"
        ry="1"
        fill="#F4A4C0"
        opacity="0.7"
      />
      <ellipse
        cx="29.8"
        cy="26.2"
        rx="1.8"
        ry="1"
        fill="#F4A4C0"
        opacity="0.7"
      />

      <path
        d="M21.8 27.5C22.6 28.6 25.4 28.6 26.2 27.5"
        stroke="#C93A25"
        strokeWidth="1.5"
        strokeLinecap="round"
      />

      {c.hasGlasses && (
        <g stroke="#232C73" strokeWidth="1.3">
          <rect
            x="17"
            y="21.2"
            width="6.2"
            height="4.6"
            rx="1.5"
            fill="white"
            fillOpacity="0.2"
          />
          <rect
            x="24.8"
            y="21.2"
            width="6.2"
            height="4.6"
            rx="1.5"
            fill="white"
            fillOpacity="0.2"
          />
          <line x1="23.2" y1="23.3" x2="24.8" y2="23.3" />
        </g>
      )}

      {c.hasSakuraPin && (
        <g transform="translate(30, 15.5)">
          <circle cx="0" cy="0" r="2.6" fill="#F472B6" />
          <circle cx="0" cy="0" r="1" fill="#FFF1D6" />
        </g>
      )}
    </svg>
  );
}

const SHEET_DURATION_MS = 240;

export function VoiceSelector({
  variant = "header",
  drawerOpen = true,
}: {
  variant?: "header" | "drawer";
  drawerOpen?: boolean;
}) {
  const { play, stop, isPlaying: isAudioPlaying } = useJapaneseAudio();
  const [voices, setVoices] = useState<JapaneseVoiceOption[]>(PRESET_VOICES);
  const [selectedURI, setSelectedURI] = useState<string>("nanami");
  const [playingURI, setPlayingURI] = useState<string>("");
  const [isMuted, setIsMuted] = useState<boolean>(() => getVoiceMuted());
  const [rawOpen, setRawOpen] = useState(false);
  const [keepVisible, setKeepVisible] = useState(false);
  const [isTouchOrCompact, setIsTouchOrCompact] = useState(false);
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const hideTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const isDrawer = variant === "drawer";
  const isOpen = isDrawer ? drawerOpen && rawOpen : rawOpen;
  const activePlayingURI = isAudioPlaying ? playingURI : "";

  const toggleSheet = (next: boolean | ((prev: boolean) => boolean)) => {
    setRawOpen((prev) => {
      const current = isDrawer ? drawerOpen && prev : prev;
      const target = typeof next === "function" ? next(current) : next;
      if (isDrawer) {
        if (hideTimerRef.current) {
          clearTimeout(hideTimerRef.current);
          hideTimerRef.current = null;
        }
        if (target) {
          setKeepVisible(true);
        } else {
          hideTimerRef.current = setTimeout(() => {
            setKeepVisible(false);
            hideTimerRef.current = null;
          }, SHEET_DURATION_MS);
        }
      }
      return target;
    });
  };

  useEffect(() => {
    installGlobalVoiceInterceptor();

    const handleMuteSync = (e: Event) => {
      const custom = e as CustomEvent<{ muted: boolean }>;
      setIsMuted(custom.detail.muted);
      if (custom.detail.muted) {
        stop();
        setPlayingURI("");
      }
    };

    const loadVoices = () => {
      const detected = getJapaneseVoices({ includeFallback: false });
      const merged = mergeVoiceOptions(detected);
      setVoices(merged);

      const saved = getSavedVoiceURI();
      if (saved && merged.some((v) => v.voiceURI === saved)) {
        setSelectedURI(saved);
        return;
      }

      const defaultVoice = resolveSelectedVoice();
      if (defaultVoice) {
        const matched = merged.find(
          (v) =>
            v.voiceURI === defaultVoice.voiceURI ||
            v.name === defaultVoice.name,
        );
        if (matched) {
          setSelectedURI(matched.voiceURI);
          return;
        }
      }

      setSelectedURI("nanami");
    };

    loadVoices();
    window.addEventListener(VOICE_MUTE_EVENT, handleMuteSync);

    const synth =
      typeof window !== "undefined" && "speechSynthesis" in window
        ? window.speechSynthesis
        : null;
    synth?.addEventListener("voiceschanged", loadVoices);

    return () => {
      window.removeEventListener(VOICE_MUTE_EVENT, handleMuteSync);
      synth?.removeEventListener("voiceschanged", loadVoices);
      if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
    };
  }, [stop]);

  useEffect(() => {
    const updateMode = () => {
      if (typeof window === "undefined") return;
      const coarse = window.matchMedia(
        "(hover: none), (pointer: coarse)",
      ).matches;
      const compact = window.innerWidth < 1024;
      setIsTouchOrCompact(coarse || compact);
    };

    updateMode();
    window.addEventListener("resize", updateMode);
    return () => window.removeEventListener("resize", updateMode);
  }, []);

  useEffect(() => {
    const handleOutside = (e: MouseEvent | TouchEvent) => {
      if (
        wrapperRef.current &&
        !wrapperRef.current.contains(e.target as Node)
      ) {
        setRawOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") setRawOpen(false);
    };

    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("touchstart", handleOutside);
    document.addEventListener("keydown", handleEsc);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("touchstart", handleOutside);
      document.removeEventListener("keydown", handleEsc);
    };
  }, []);

  const currentVoice =
    voices.find((v) => v.voiceURI === selectedURI) || voices[0];

  const handleToggleMute = () => {
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);
    setVoiceMuted(nextMuted);
    if (nextMuted) {
      stop();
      setPlayingURI("");
    }
  };

  const handleSelectVoice = async (voiceURI: string) => {
    setSelectedURI(voiceURI);
    saveVoiceURI(voiceURI);

    if (isMuted) {
      setIsMuted(false);
      setVoiceMuted(false);
    }

    setPlayingURI(voiceURI);
    if (isTouchOrCompact || isDrawer) {
      toggleSheet(false);
    }

    try {
      await play("こんにちは、一緒に日本語を勉強しましょう！", {
        voice: voiceURI,
        rate: 1,
        allowFallbackSpeech: true,
      });
    } finally {
      setPlayingURI((prev) => (prev === voiceURI ? "" : prev));
    }
  };

  const handlePreview = async (e: React.MouseEvent, voiceURI: string) => {
    e.stopPropagation();
    if (activePlayingURI === voiceURI) {
      stop();
      setPlayingURI("");
      return;
    }

    setPlayingURI(voiceURI);
    try {
      await play("こんにちは、よろしくお願いします。", {
        voice: voiceURI,
        rate: 1,
        allowFallbackSpeech: true,
      });
    } finally {
      setPlayingURI((prev) => (prev === voiceURI ? "" : prev));
    }
  };

  const listContent = (
    <div
      className={`bg-white text-[#1F2233] rounded-2xl shadow-2xl border border-[#E6DFD0] space-y-2 ${
        isDrawer ? "p-2" : "p-2.5"
      }`}
    >
      <div className="px-2 py-1 border-b border-[#E6DFD0]/70 flex items-center justify-between gap-2">
        <div className="min-w-0">
          <div className="text-xs font-extrabold text-[#1F2233] truncate">
            {isDrawer ? "Giọng đọc & Âm thanh" : "Người đồng hành luyện nghe"}
          </div>
          {!isDrawer && (
            <div className="text-[11px] text-[#506078]">
              Áp dụng cho toàn bộ từ vựng & ngữ pháp
            </div>
          )}
        </div>
        <div className="flex items-center gap-1 shrink-0">
          <span className="px-1.5 py-0.5 rounded-full bg-[#ECEEFB] text-[#3C4BB4] text-[10px] font-extrabold">
            {voices.length} giọng
          </span>
          <button
            type="button"
            aria-label="Đóng danh sách giọng đọc"
            onClick={() => toggleSheet(false)}
            className="w-6 h-6 rounded-full bg-[#FAF6EE] text-[#506078] flex items-center justify-center cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      <button
        type="button"
        onClick={handleToggleMute}
        className={`w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-xl border text-xs font-extrabold transition cursor-pointer ${
          isMuted
            ? "bg-[#FDEBE7] border-[#F4C5BD] text-[#C93A25]"
            : "bg-[#E6F4EC] border-[#B8DFCA] text-[#2E7D5B]"
        }`}
      >
        <span className="flex items-center gap-2">
          {isMuted ? (
            <VolumeX className="w-4 h-4 shrink-0" />
          ) : (
            <Volume2 className="w-4 h-4 shrink-0" />
          )}
          <span>
            {isMuted ? "Đang tắt loa (Im lặng)" : "Âm thanh đang bật"}
          </span>
        </span>
        <span
          className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
            isMuted ? "bg-[#C93A25] text-white" : "bg-[#2E7D5B] text-white"
          }`}
        >
          {isMuted ? "Bật lại" : "Tắt loa"}
        </span>
      </button>

      <div
        className={`overflow-y-auto space-y-1 pr-0.5 transition-opacity ${
          isMuted ? "opacity-65" : "opacity-100"
        } ${isDrawer ? "max-h-48" : "max-h-68"}`}
      >
        {voices.map((voice) => {
          const isSelected = voice.voiceURI === selectedURI;
          const isPlaying = voice.voiceURI === activePlayingURI;

          return (
            <div
              key={voice.voiceURI}
              onClick={() => handleSelectVoice(voice.voiceURI)}
              className={`flex items-center justify-between gap-2 px-2 py-1.5 rounded-xl text-xs transition cursor-pointer ${
                isSelected
                  ? "bg-[#ECEEFB] text-[#3C4BB4] font-extrabold ring-1 ring-[#C7CEF5]"
                  : "hover:bg-[#FAF6EE] text-[#1F2233] font-semibold"
              }`}
            >
              <div className="flex items-center gap-2 min-w-0">
                <div className="relative shrink-0">
                  <VoiceCharacterAvatar
                    avatarId={voice.avatarId}
                    className={isDrawer ? "w-8 h-8" : "w-9 h-9"}
                  />
                  {isSelected && (
                    <span className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 rounded-full bg-[#3C4BB4] text-white flex items-center justify-center ring-2 ring-white">
                      <Check className="w-2 h-2 stroke-3" />
                    </span>
                  )}
                </div>

                <div className="truncate">
                  <div className="truncate text-[12px]">{voice.label}</div>
                  <span
                    className={`inline-block text-[10px] font-bold px-1.5 py-0.2 rounded mt-0.5 ${
                      voice.genderHint === "Nam"
                        ? "bg-[#E4F1FB] text-[#1F6FB5]"
                        : "bg-[#FDEAF1] text-[#CC3A6F]"
                    }`}
                  >
                    {voice.genderHint}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={(e) => handlePreview(e, voice.voiceURI)}
                title="Nghe thử giọng này"
                className={`w-7 h-7 rounded-lg border flex items-center justify-center shrink-0 transition cursor-pointer ${
                  isPlaying
                    ? "bg-[#C93A25] border-[#C93A25] text-white animate-pulse"
                    : "bg-white hover:bg-[#3C4BB4] text-[#506078] hover:text-white border-[#E6DFD0]"
                }`}
              >
                {isPlaying ? (
                  <Volume2 className="w-3 h-3" />
                ) : (
                  <Play className="w-3 h-3 fill-current ml-0.5" />
                )}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );

  const isDrawerSheetShown = isOpen || keepVisible;

  return (
    <div
      ref={wrapperRef}
      className={`relative ${isDrawer ? "w-full" : "group"}`}
    >
      <button
        type="button"
        title={
          isMuted
            ? "Đang tắt loa · Bấm để bật lại hoặc đổi giọng"
            : "Đổi giọng đọc tiếng Nhật"
        }
        aria-expanded={isOpen}
        onClick={() => {
          if (isTouchOrCompact || isDrawer) {
            toggleSheet((prev) => !prev);
          }
        }}
        className={`flex items-center justify-between gap-2 pl-1.5 pr-2.5 py-1.5 rounded-full border text-xs font-bold transition cursor-pointer ${
          isMuted
            ? "bg-[#FDEBE7] hover:bg-[#FDEBE7]/80 border-[#F4C5BD] text-[#C93A25]"
            : "bg-[#FAF6EE] hover:bg-[#ECEEFB] border-[#E6DFD0] hover:border-[#C7CEF5] text-[#1F2233] hover:text-[#3C4BB4]"
        } ${isDrawer ? "w-full" : "lg:w-36"}`}
      >
        <div className="relative shrink-0">
          <VoiceCharacterAvatar
            avatarId={currentVoice?.avatarId || "nanami"}
            className={`w-7 h-7 transition-opacity ${isMuted ? "opacity-60" : ""}`}
          />
          {isMuted && (
            <span className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 rounded-full bg-[#C93A25] text-white flex items-center justify-center ring-2 ring-white">
              <VolumeX className="w-2 h-2" />
            </span>
          )}
        </div>

        <span
          className={`${
            isDrawer ? "block" : "hidden lg:block"
          } flex-1 text-left truncate`}
        >
          {isMuted
            ? "Đã tắt loa"
            : currentVoice
              ? isDrawer
                ? currentVoice.label
                : currentVoice.label.split(" ")[0]
              : "Giọng đọc"}
        </span>

        <ChevronDown
          className={`w-3.5 h-3.5 shrink-0 opacity-70 transition-transform duration-200 ${
            isDrawer
              ? isOpen
                ? "rotate-180"
                : ""
              : isTouchOrCompact
                ? isOpen
                  ? "rotate-180"
                  : ""
                : "group-hover:rotate-180"
          }`}
        />
      </button>

      {isDrawer && (
        <div
          aria-hidden={!isOpen}
          className={`absolute inset-x-0 bottom-full mb-2 z-50 origin-bottom transition-all duration-240 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform ${
            isDrawerSheetShown ? "visible" : "invisible pointer-events-none"
          } ${
            isOpen
              ? "opacity-100 translate-y-0 scale-100"
              : "opacity-0 translate-y-3 scale-[0.97] pointer-events-none"
          }`}
        >
          {listContent}
        </div>
      )}

      {!isDrawer && (
        <div
          className={`hidden sm:block transition-all duration-200 ease-out absolute right-0 top-full pt-2 w-80 max-w-[calc(100vw-2rem)] z-50 ${
            isTouchOrCompact
              ? isOpen
                ? "visible opacity-100 translate-y-0"
                : "invisible opacity-0 -translate-y-1.5 pointer-events-none"
              : "invisible opacity-0 -translate-y-1.5 group-hover:visible group-hover:opacity-100 group-hover:translate-y-0"
          }`}
        >
          {listContent}
        </div>
      )}
    </div>
  );
}
