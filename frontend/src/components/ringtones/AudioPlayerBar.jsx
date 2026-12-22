import React, { useEffect, useRef, useState } from 'react';
import { Music, Pause, Play, Volume2, VolumeX, X } from 'lucide-react';
import { formatDurationSeconds } from '../../utils/formatters';
import { safeMediaUrl } from '../../utils/security';

const AudioPlayerBar = ({ track, isPlaying, onTogglePlay, onClose }) => {
  const audioRef = useRef(null);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isMuted, setIsMuted] = useState(false);

  const safeAudioSrc = safeMediaUrl(track?.audioUrl || '');
  const safeCoverSrc = safeMediaUrl(track?.coverImage || '');

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !track || !safeAudioSrc) return;

    audio.load();
    setCurrentTime(0);
    setDuration(0);

    if (isPlaying) {
      audio.play().catch(() => {});
    }
  }, [track?._id, safeAudioSrc]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !track || !safeAudioSrc) return;

    if (isPlaying) {
      audio.play().catch(() => {});
    } else {
      audio.pause();
    }
  }, [isPlaying, track, safeAudioSrc]);

  if (!track) return null;

  const handleSeek = (e) => {
    const val = Number(e.target.value);
    if (audioRef.current && Number.isFinite(val)) {
      audioRef.current.currentTime = val;
      setCurrentTime(val);
    }
  };

  const toggleMute = () => {
    if (!audioRef.current) return;
    audioRef.current.muted = !isMuted;
    setIsMuted(!isMuted);
  };

  return (
    <div className="fixed bottom-4 left-1/2 z-40 w-[calc(100%-2rem)] max-w-3xl -translate-x-1/2 animate-fade-in-up">
      <div className="rounded-2xl border border-[#E9A832]/40 bg-[#230E34]/95 px-4 py-3 shadow-goldStrong backdrop-blur-xl sm:px-5">
        <audio
          ref={audioRef}
          src={safeAudioSrc || undefined}
          onLoadedMetadata={(e) => {
            const d = e.currentTarget.duration;
            setDuration(Number.isFinite(d) ? d : 0);
          }}
          onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime || 0)}
          onEnded={() => onTogglePlay(false)}
        />

        <div className="flex flex-wrap items-center gap-3 sm:flex-nowrap sm:gap-4">
          {/* Cover + Title */}
          <div className="flex min-w-0 flex-1 items-center gap-3">
            {safeCoverSrc ? (
              <img
                src={safeCoverSrc}
                alt={track.title}
                className="h-11 w-11 shrink-0 rounded-xl border border-[#E9A832]/30 object-cover"
              />
            ) : (
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#E9A832]/30 bg-[#311646]">
                <Music className="h-5 w-5 text-[#FEDB7A]" />
              </div>
            )}
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-white">{track.title}</p>
              <p className="truncate text-xs text-[#FEDB7A]/80">
                {track.category || 'Divine Bhakti Audio'}
              </p>
            </div>
          </div>

          {/* Controls + Scrubber */}
          <div className="flex w-full items-center gap-3 sm:w-auto sm:flex-[1.4]">
            <button
              type="button"
              onClick={() => onTogglePlay(!isPlaying)}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#FEDB7A] to-[#E9A832] text-[#1A0B26] shadow-gold transition hover:scale-105"
              aria-label={isPlaying ? 'Pause' : 'Play'}
            >
              {isPlaying ? (
                <Pause className="h-4 w-4 fill-current" />
              ) : (
                <Play className="ml-0.5 h-4 w-4 fill-current" />
              )}
            </button>

            <span className="w-10 text-right text-[11px] tabular-nums text-[#C8B6D8]">
              {formatDurationSeconds(currentTime)}
            </span>

            <input
              type="range"
              min={0}
              max={duration || 100}
              step={0.1}
              value={currentTime}
              onChange={handleSeek}
              className="divine-range flex-1"
              aria-label="Track progress"
            />

            <span className="w-10 text-[11px] tabular-nums text-[#C8B6D8]">
              {duration ? formatDurationSeconds(duration) : track.duration || '0:00'}
            </span>
          </div>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={toggleMute}
              className="rounded-lg p-2 text-[#C8B6D8] hover:bg-white/10 hover:text-white"
              aria-label={isMuted ? 'Unmute' : 'Mute'}
            >
              {isMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg p-2 text-[#C8B6D8] hover:bg-white/10 hover:text-white"
              aria-label="Close player"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AudioPlayerBar;
