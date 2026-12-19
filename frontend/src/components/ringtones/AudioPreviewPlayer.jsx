import React, { useEffect, useRef, useState } from 'react';
import { Music2, Pause, Play, Volume2, VolumeX } from 'lucide-react';
import { formatDurationSeconds } from '../../utils/formatters';

const AudioPreviewPlayer = ({
  src,
  title = 'Audio Preview',
  onDurationDetected,
}) => {
  const audioRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isMuted, setIsMuted] = useState(false);

  useEffect(() => {
    setIsPlaying(false);
    setCurrentTime(0);
    setDuration(0);
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.load();
    }
  }, [src]);

  if (!src) {
    return (
      <div className="flex items-center gap-3 rounded-2xl border border-[#E9A832]/15 bg-[#1A0B26]/55 p-4 text-xs text-[#C8B6D8]/70">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#311646] text-[#E9A832]/60">
          <Music2 className="h-5 w-5" />
        </div>
        <span>Upload an MP3, M4A or WAV file to preview audio before saving.</span>
      </div>
    );
  }

  const togglePlay = async () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (isPlaying) {
      audio.pause();
      setIsPlaying(false);
    } else {
      try {
        await audio.play();
        setIsPlaying(true);
      } catch {
        setIsPlaying(false);
      }
    }
  };

  const handleSeek = (e) => {
    const nextTime = Number(e.target.value);
    if (audioRef.current) {
      audioRef.current.currentTime = nextTime;
      setCurrentTime(nextTime);
    }
  };

  const toggleMute = () => {
    if (!audioRef.current) return;
    audioRef.current.muted = !isMuted;
    setIsMuted(!isMuted);
  };

  return (
    <div className="rounded-2xl border border-[#E9A832]/30 bg-gradient-to-r from-[#281139] to-[#1A0B26] p-4 shadow-gold">
      <audio
        ref={audioRef}
        src={src}
        preload="metadata"
        onLoadedMetadata={(e) => {
          const secs = e.currentTarget.duration;
          if (Number.isFinite(secs) && secs > 0) {
            setDuration(secs);
            if (typeof onDurationDetected === 'function') {
              onDurationDetected(formatDurationSeconds(secs));
            }
          }
        }}
        onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
        onEnded={() => {
          setIsPlaying(false);
          setCurrentTime(0);
        }}
      />

      <div className="flex items-center gap-3.5">
        <button
          type="button"
          onClick={togglePlay}
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#FEDB7A] via-[#E9A832] to-[#F6A23B] text-[#1A0B26] shadow-gold transition hover:scale-105"
          aria-label={isPlaying ? 'Pause audio preview' : 'Play audio preview'}
        >
          {isPlaying ? <Pause className="h-5 w-5 fill-current" /> : <Play className="ml-0.5 h-5 w-5 fill-current" />}
        </button>

        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <p className="truncate text-xs font-semibold text-[#FEDB7A]">{title}</p>
            <span className="shrink-0 text-[11px] tabular-nums text-[#C8B6D8]">
              {formatDurationSeconds(currentTime)} / {formatDurationSeconds(duration)}
            </span>
          </div>

          <input
            type="range"
            min={0}
            max={duration || 100}
            step={0.1}
            value={currentTime}
            onChange={handleSeek}
            className="divine-range mt-2 w-full"
            aria-label="Audio seek slider"
          />
        </div>

        <button
          type="button"
          onClick={toggleMute}
          className="rounded-lg p-2 text-[#C8B6D8] transition hover:bg-white/10 hover:text-white"
          aria-label={isMuted ? 'Unmute audio' : 'Mute audio'}
        >
          {isMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
        </button>
      </div>
    </div>
  );
};

export default AudioPreviewPlayer;
