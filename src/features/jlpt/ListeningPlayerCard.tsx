"use client";

import { useEffect, useRef, useState } from "react";
import { Volume2 } from "lucide-react";

interface ListeningPlayerCardProps {
  audioUrl?: string;
  imageUrl?: string;
  maxPlays?: number;
}

function ListeningPlayerInner({
  audioUrl,
  imageUrl,
  maxPlays = 2,
}: ListeningPlayerCardProps) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [playCount, setPlayCount] = useState(0);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const audio = audioRef.current;
    return () => {
      if (audio) {
        audio.pause();
        audio.currentTime = 0;
      }
    };
  }, []);

  const handlePlay = async () => {
    if (!audioUrl || !audioRef.current || playCount >= maxPlays) return;
    try {
      audioRef.current.currentTime = 0;
      await audioRef.current.play();
      setPlaying(true);
    } catch {
      setPlaying(false);
    }
  };

  return (
    <div className="space-y-3 rounded-2xl border border-[#E6DFD0] bg-[#FAF6EE] p-4">
      {imageUrl && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={imageUrl}
          alt="Hình minh họa câu nghe"
          className="max-h-64 w-full rounded-xl border border-[#E6DFD0] bg-white object-contain"
        />
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          disabled={!audioUrl || playCount >= maxPlays}
          onClick={handlePlay}
          className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[#3C4BB4] px-4 py-2 text-xs font-extrabold text-white transition hover:bg-[#2F3B94] disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Volume2 className="h-4 w-4" />
          {playing ? "Đang phát..." : `Nghe ${maxPlays} lần`}
        </button>

        <span className="text-xs font-bold text-[#506078]">
          Đã nghe: {playCount}/{maxPlays} lần
        </span>
      </div>

      <p className="text-xs text-[#506078]">
        Lời thoại sẽ hiện sau khi bạn nộp bài.
      </p>

      {audioUrl && (
        <audio
          ref={audioRef}
          src={audioUrl}
          preload="none"
          onEnded={() => {
            setPlaying(false);
            setPlayCount((c) => Math.min(maxPlays, c + 1));
          }}
        />
      )}
    </div>
  );
}

export function ListeningPlayerCard(props: ListeningPlayerCardProps) {
  return <ListeningPlayerInner key={props.audioUrl ?? "empty"} {...props} />;
}
