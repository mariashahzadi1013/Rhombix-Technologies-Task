import {
  AlertCircle,
  ChevronDown,
  Heart,
  ListMusic,
  ListPlus,
  Loader2,
  Maximize2,
  Pause,
  Play,
  Repeat,
  Repeat1,
  RotateCcw,
  Shuffle,
  SkipBack,
  SkipForward,
  Volume1,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useState } from 'react';
import { CATEGORY_MAP, formatTime } from '../data/catalog';
import { RepeatMode, Track } from '../types/music';
import { Artwork } from './Artwork';

interface PlayerBarProps {
  currentTrack: Track | null;
  isPlaying: boolean;
  isLoading: boolean;
  audioError: string | null;
  currentTime: number;
  duration: number;
  volume: number;
  isMuted: boolean;
  shuffle: boolean;
  repeatMode: RepeatMode;
  isFavorite: boolean;
  queueOpen: boolean;
  onPlayPause: () => void;
  onNext: () => void;
  onPrev: () => void;
  onSeek: (time: number) => void;
  onVolumeChange: (val: number) => void;
  onToggleMute: () => void;
  onToggleShuffle: () => void;
  onCycleRepeat: () => void;
  onToggleFavorite: (trackId: string) => void;
  onAddToPlaylist: (track: Track) => void;
  onToggleQueue: () => void;
  onRetryAudio: () => void;
}

export function PlayerBar({
  currentTrack,
  isPlaying,
  isLoading,
  audioError,
  currentTime,
  duration,
  volume,
  isMuted,
  shuffle,
  repeatMode,
  isFavorite,
  queueOpen,
  onPlayPause,
  onNext,
  onPrev,
  onSeek,
  onVolumeChange,
  onToggleMute,
  onToggleShuffle,
  onCycleRepeat,
  onToggleFavorite,
  onAddToPlaylist,
  onToggleQueue,
  onRetryAudio,
}: PlayerBarProps) {
  const [expanded, setExpanded] = useState(false);

  const safeDuration = duration > 0 ? duration : currentTrack?.duration ?? 0;
  const progressPct =
    safeDuration > 0 ? Math.min(100, Math.max(0, (currentTime / safeDuration) * 100)) : 0;
  const effectiveVolume = isMuted ? 0 : volume;
  const volumePct = Math.round(effectiveVolume * 100);

  const VolumeIcon = effectiveVolume === 0 ? VolumeX : effectiveVolume < 0.5 ? Volume1 : Volume2;

  return (
    <>
      <footer
        aria-label="Audio player"
        className="relative z-30 shrink-0 border-t border-white/[0.08] vybe-glass-strong"
      >
        {/* Top interactive seek hairline on mobile */}
        <div
          className="md:hidden h-1 w-full bg-white/10 cursor-pointer relative"
          onClick={(e) => {
            if (!currentTrack || safeDuration <= 0) return;
            const rect = e.currentTarget.getBoundingClientRect();
            const ratio = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
            onSeek(ratio * safeDuration);
          }}
        >
          <div
            className="h-full vybe-gradient-bg transition-[width] duration-75"
            style={{ width: `${progressPct}%` }}
          />
        </div>

        {/* Inline audio error strip */}
        {audioError && currentTrack && (
          <div className="flex items-center justify-between gap-3 bg-rose-950/60 border-b border-rose-500/20 px-4 py-1.5 text-xs text-rose-200">
            <div className="flex items-center gap-2 min-w-0">
              <AlertCircle className="h-3.5 w-3.5 shrink-0 text-rose-300" />
              <span className="truncate">{audioError}</span>
            </div>
            <button
              type="button"
              onClick={onRetryAudio}
              className="flex items-center gap-1 rounded-md bg-rose-500/20 px-2.5 py-1 text-xs font-medium text-rose-100 hover:bg-rose-500/35 shrink-0"
            >
              <RotateCcw className="h-3 w-3" />
              Retry
            </button>
          </div>
        )}

        <div className="flex h-[74px] md:h-[88px] items-center justify-between gap-3 md:gap-6 px-3 sm:px-5 lg:px-6">
          {/* Left: Now Playing artwork & info */}
          <div className="flex items-center gap-3 min-w-0 flex-1 md:flex-none md:w-[30%] md:max-w-[340px]">
            {currentTrack ? (
              <>
                <button
                  type="button"
                  onClick={() => setExpanded(true)}
                  className="relative group shrink-0 rounded-xl overflow-hidden md:cursor-pointer"
                  aria-label="Expand now playing view"
                >
                  <Artwork
                    artwork={currentTrack.artwork}
                    alt={`${currentTrack.title} artwork`}
                    className="h-12 w-12 md:h-14 md:w-14"
                    roundedClass="rounded-xl"
                    showMonogram={false}
                  />
                  <span className="hidden md:flex absolute inset-0 items-center justify-center bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Maximize2 className="h-4 w-4 text-white" />
                  </span>
                </button>

                <div className="min-w-0 flex-1">
                  <button
                    type="button"
                    onClick={() => setExpanded(true)}
                    className="block max-w-full text-left"
                  >
                    <p className="text-sm font-semibold text-white truncate">
                      {currentTrack.title}
                    </p>
                    <p className="text-xs text-slate-400 truncate mt-0.5">
                      {currentTrack.artist}
                    </p>
                  </button>
                </div>

                <div className="hidden sm:flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => onToggleFavorite(currentTrack.id)}
                    aria-label={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
                    className={`flex h-9 w-9 items-center justify-center rounded-lg transition-colors ${
                      isFavorite
                        ? 'text-violet-400 hover:bg-violet-500/15'
                        : 'text-slate-400 hover:bg-white/[0.06] hover:text-white'
                    }`}
                  >
                    <Heart className={`h-4 w-4 ${isFavorite ? 'fill-current' : ''}`} />
                  </button>
                  <button
                    type="button"
                    onClick={() => onAddToPlaylist(currentTrack)}
                    aria-label="Add current song to playlist"
                    className="hidden lg:flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 hover:bg-white/[0.06] hover:text-white transition-colors"
                  >
                    <ListPlus className="h-4 w-4" />
                  </button>
                </div>
              </>
            ) : (
              <div className="flex items-center gap-3 text-slate-500">
                <div className="h-12 w-12 rounded-xl bg-white/[0.04] ring-1 ring-inset ring-white/[0.07]" />
                <div className="min-w-0">
                  <p className="text-sm font-medium text-slate-300">Ready to play</p>
                  <p className="text-xs text-slate-500">Pick any track to listen</p>
                </div>
              </div>
            )}
          </div>

          {/* Center: Controls & Seek bar */}
          <div className="flex md:flex-col items-center justify-end md:justify-center gap-1.5 md:gap-2 md:flex-1 md:max-w-[560px]">
            <div className="flex items-center gap-1 sm:gap-2 md:gap-3">
              <button
                type="button"
                onClick={onToggleShuffle}
                aria-label={shuffle ? 'Disable shuffle' : 'Enable shuffle'}
                aria-pressed={shuffle}
                className={`hidden md:flex h-9 w-9 items-center justify-center rounded-lg transition-colors ${
                  shuffle
                    ? 'text-violet-400 bg-violet-500/12'
                    : 'text-slate-400 hover:text-white hover:bg-white/[0.05]'
                }`}
                title="Shuffle"
              >
                <Shuffle className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={onPrev}
                disabled={!currentTrack}
                aria-label="Previous song"
                className="flex h-10 w-10 items-center justify-center rounded-full text-slate-200 hover:bg-white/[0.07] hover:text-white disabled:opacity-40 transition-colors"
                title="Previous"
              >
                <SkipBack className="h-5 w-5 fill-current" />
              </button>

              <button
                type="button"
                onClick={onPlayPause}
                disabled={!currentTrack}
                aria-label={isPlaying ? 'Pause' : 'Play'}
                className="flex h-11 w-11 items-center justify-center rounded-full bg-white text-[#07070b] shadow-lg shadow-violet-950/35 hover:scale-105 active:scale-95 disabled:opacity-40 transition-transform"
                title={isPlaying ? 'Pause' : 'Play'}
              >
                {isLoading ? (
                  <Loader2 className="h-5 w-5 animate-spin text-[#07070b]" />
                ) : isPlaying ? (
                  <Pause className="h-5 w-5 fill-current" />
                ) : (
                  <Play className="h-5 w-5 fill-current ml-0.5" />
                )}
              </button>

              <button
                type="button"
                onClick={onNext}
                disabled={!currentTrack}
                aria-label="Next song"
                className="flex h-10 w-10 items-center justify-center rounded-full text-slate-200 hover:bg-white/[0.07] hover:text-white disabled:opacity-40 transition-colors"
                title="Next"
              >
                <SkipForward className="h-5 w-5 fill-current" />
              </button>

              <button
                type="button"
                onClick={onCycleRepeat}
                aria-label={`Repeat mode: ${repeatMode}`}
                className={`hidden md:flex h-9 w-9 items-center justify-center rounded-lg transition-colors ${
                  repeatMode !== 'off'
                    ? 'text-violet-400 bg-violet-500/12'
                    : 'text-slate-400 hover:text-white hover:bg-white/[0.05]'
                }`}
                title={`Repeat: ${repeatMode === 'off' ? 'Off' : repeatMode === 'all' ? 'All' : 'One'}`}
              >
                {repeatMode === 'one' ? (
                  <Repeat1 className="h-4 w-4" />
                ) : (
                  <Repeat className="h-4 w-4" />
                )}
              </button>
            </div>

            {/* Seek Progress Bar (desktop/tablet) */}
            <div className="hidden md:flex w-full items-center gap-3">
              <span className="font-mono-tabular text-xs text-slate-400 w-10 text-right shrink-0">
                {formatTime(currentTime)}
              </span>

              <div className="relative flex-1 flex items-center h-5 group">
                <div className="absolute inset-x-0 h-1 rounded-full bg-white/15 overflow-hidden">
                  <div
                    className="h-full vybe-gradient-bg rounded-full"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
                <input
                  type="range"
                  min={0}
                  max={safeDuration || 1}
                  step={0.1}
                  value={Math.min(currentTime, safeDuration || 1)}
                  disabled={!currentTrack || safeDuration <= 0}
                  onChange={(e) => onSeek(parseFloat(e.target.value))}
                  aria-label="Seek audio progress"
                  className="vybe-range relative z-10 w-full h-5"
                />
              </div>

              <span className="font-mono-tabular text-xs text-slate-400 w-10 shrink-0">
                {formatTime(safeDuration)}
              </span>
            </div>
          </div>

          {/* Right: Volume & Queue */}
          <div className="hidden md:flex items-center justify-end gap-2 w-[30%] max-w-[300px]">
            <button
              type="button"
              onClick={onToggleQueue}
              aria-label="Toggle playback queue"
              aria-pressed={queueOpen}
              className={`flex h-9 w-9 items-center justify-center rounded-lg transition-colors ${
                queueOpen
                  ? 'text-violet-300 bg-violet-500/15'
                  : 'text-slate-400 hover:text-white hover:bg-white/[0.06]'
              }`}
              title="Up Next Queue"
            >
              <ListMusic className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={onToggleMute}
              aria-label={isMuted || volume === 0 ? 'Unmute volume' : 'Mute volume'}
              className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 hover:text-white hover:bg-white/[0.06] transition-colors"
              title={isMuted || volume === 0 ? 'Unmute' : 'Mute'}
            >
              <VolumeIcon className="h-4 w-4" />
            </button>

            <div className="relative flex w-24 lg:w-28 items-center h-5">
              <div className="absolute inset-x-0 h-1 rounded-full bg-white/15 overflow-hidden">
                <div
                  className="h-full bg-slate-100 rounded-full"
                  style={{ width: `${volumePct}%` }}
                />
              </div>
              <input
                type="range"
                min={0}
                max={1}
                step={0.01}
                value={effectiveVolume}
                onChange={(e) => onVolumeChange(parseFloat(e.target.value))}
                aria-label="Volume"
                className="vybe-range relative z-10 w-full h-5"
              />
            </div>
          </div>
        </div>
      </footer>

      {/* Expandable Full Now Playing Drawer (great for mobile & desktop immersion) */}
      {expanded && currentTrack && (
        <div
          className="fixed inset-0 z-50 flex flex-col bg-[#07070b] overflow-y-auto vybe-view-enter"
          role="dialog"
          aria-modal="true"
          aria-label="Now Playing"
        >
          <div
            className="pointer-events-none absolute inset-0 opacity-35"
            style={{
              background: `radial-gradient(circle at 50% 25%, ${currentTrack.artwork.gradientFrom} 0%, transparent 62%)`,
            }}
            aria-hidden="true"
          />

          <div className="relative z-10 flex items-center justify-between px-6 py-5 border-b border-white/[0.06]">
            <button
              type="button"
              onClick={() => setExpanded(false)}
              className="flex h-10 w-10 items-center justify-center rounded-xl text-slate-300 hover:bg-white/[0.07] hover:text-white"
              aria-label="Close now playing"
            >
              <ChevronDown className="h-6 w-6" />
            </button>
            <div className="text-center">
              <p className="text-xs text-slate-400">Now Playing</p>
              <p className="text-sm font-medium text-white">
                {CATEGORY_MAP[currentTrack.category]?.name ?? currentTrack.category}
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setExpanded(false);
                onToggleQueue();
              }}
              className="flex h-10 w-10 items-center justify-center rounded-xl text-slate-300 hover:bg-white/[0.07] hover:text-white"
              aria-label="Open queue"
            >
              <ListMusic className="h-5 w-5" />
            </button>
          </div>

          <div className="relative z-10 flex flex-1 flex-col items-center justify-center px-6 py-8 max-w-lg mx-auto w-full gap-8">
            <Artwork
              artwork={currentTrack.artwork}
              alt={`${currentTrack.title} cover`}
              className="w-full max-w-[320px] aspect-square shadow-2xl shadow-black/70"
              roundedClass="rounded-2xl"
            />

            <div className="w-full flex items-center justify-between gap-4">
              <div className="min-w-0">
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-white truncate">
                  {currentTrack.title}
                </h2>
                <p className="text-sm text-slate-400 mt-1 truncate">
                  {currentTrack.artist} · {currentTrack.album}
                </p>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => onToggleFavorite(currentTrack.id)}
                  aria-label={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
                  className={`flex h-11 w-11 items-center justify-center rounded-xl transition-colors ${
                    isFavorite ? 'text-violet-400 bg-violet-500/15' : 'text-slate-300 hover:bg-white/[0.06]'
                  }`}
                >
                  <Heart className={`h-5 w-5 ${isFavorite ? 'fill-current' : ''}`} />
                </button>
                <button
                  type="button"
                  onClick={() => onAddToPlaylist(currentTrack)}
                  aria-label="Add to playlist"
                  className="flex h-11 w-11 items-center justify-center rounded-xl text-slate-300 hover:bg-white/[0.06]"
                >
                  <ListPlus className="h-5 w-5" />
                </button>
              </div>
            </div>

            {/* Seek bar */}
            <div className="w-full space-y-2">
              <div className="relative flex items-center h-6">
                <div className="absolute inset-x-0 h-1.5 rounded-full bg-white/15 overflow-hidden">
                  <div
                    className="h-full vybe-gradient-bg rounded-full"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
                <input
                  type="range"
                  min={0}
                  max={safeDuration || 1}
                  step={0.1}
                  value={Math.min(currentTime, safeDuration || 1)}
                  onChange={(e) => onSeek(parseFloat(e.target.value))}
                  aria-label="Seek progress"
                  className="vybe-range relative z-10 w-full h-6"
                />
              </div>
              <div className="flex justify-between font-mono-tabular text-xs text-slate-400">
                <span>{formatTime(currentTime)}</span>
                <span>{formatTime(safeDuration)}</span>
              </div>
            </div>

            {/* Transport controls */}
            <div className="w-full flex items-center justify-between max-w-xs">
              <button
                type="button"
                onClick={onToggleShuffle}
                aria-label="Toggle shuffle"
                className={`flex h-11 w-11 items-center justify-center rounded-xl ${
                  shuffle ? 'text-violet-400 bg-violet-500/15' : 'text-slate-400 hover:text-white'
                }`}
              >
                <Shuffle className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={onPrev}
                aria-label="Previous song"
                className="flex h-12 w-12 items-center justify-center rounded-full text-white hover:bg-white/10"
              >
                <SkipBack className="h-6 w-6 fill-current" />
              </button>
              <button
                type="button"
                onClick={onPlayPause}
                aria-label={isPlaying ? 'Pause' : 'Play'}
                className="flex h-16 w-16 items-center justify-center rounded-full vybe-gradient-bg text-white shadow-xl shadow-violet-900/50"
              >
                {isLoading ? (
                  <Loader2 className="h-7 w-7 animate-spin" />
                ) : isPlaying ? (
                  <Pause className="h-7 w-7 fill-current" />
                ) : (
                  <Play className="h-7 w-7 fill-current ml-1" />
                )}
              </button>
              <button
                type="button"
                onClick={onNext}
                aria-label="Next song"
                className="flex h-12 w-12 items-center justify-center rounded-full text-white hover:bg-white/10"
              >
                <SkipForward className="h-6 w-6 fill-current" />
              </button>
              <button
                type="button"
                onClick={onCycleRepeat}
                aria-label={`Repeat mode ${repeatMode}`}
                className={`flex h-11 w-11 items-center justify-center rounded-xl ${
                  repeatMode !== 'off'
                    ? 'text-violet-400 bg-violet-500/15'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {repeatMode === 'one' ? (
                  <Repeat1 className="h-5 w-5" />
                ) : (
                  <Repeat className="h-5 w-5" />
                )}
              </button>
            </div>

            {/* Volume slider */}
            <div className="w-full max-w-xs flex items-center gap-3">
              <button
                type="button"
                onClick={onToggleMute}
                aria-label={isMuted ? 'Unmute' : 'Mute'}
                className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-300 hover:bg-white/10"
              >
                <VolumeIcon className="h-5 w-5" />
              </button>
              <div className="relative flex-1 flex items-center h-5">
                <div className="absolute inset-x-0 h-1 rounded-full bg-white/15 overflow-hidden">
                  <div className="h-full bg-white rounded-full" style={{ width: `${volumePct}%` }} />
                </div>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.01}
                  value={effectiveVolume}
                  onChange={(e) => onVolumeChange(parseFloat(e.target.value))}
                  aria-label="Volume"
                  className="vybe-range relative z-10 w-full h-5"
                />
              </div>
              <span className="font-mono-tabular text-xs text-slate-400 w-9 text-right">
                {volumePct}%
              </span>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
