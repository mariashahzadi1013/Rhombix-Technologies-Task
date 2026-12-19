import { Play, X } from 'lucide-react';
import { formatTime } from '../data/catalog';
import { Track } from '../types/music';
import { Artwork } from './Artwork';
import { EqualizerBars } from './TrackRow';

interface QueueDrawerProps {
  open: boolean;
  queue: Track[];
  currentTrack: Track | null;
  isPlaying: boolean;
  onClose: () => void;
  onSelectTrack: (track: Track) => void;
}

export function QueueDrawer({
  open,
  queue,
  currentTrack,
  isPlaying,
  onClose,
  onSelectTrack,
}: QueueDrawerProps) {
  if (!open) return null;

  const currentIdx = currentTrack
    ? queue.findIndex((t) => t.id === currentTrack.id)
    : -1;
  const upNext = currentIdx >= 0 ? queue.slice(currentIdx + 1) : queue;

  return (
    <div className="fixed inset-y-0 right-0 z-40 flex w-full max-w-[340px] flex-col border-l border-white/[0.08] bg-[#0b0b12]/95 backdrop-blur-xl shadow-2xl">
      <div className="flex h-[68px] shrink-0 items-center justify-between border-b border-white/[0.06] px-5">
        <div>
          <h2 className="font-display text-base font-semibold text-white">Playing Queue</h2>
          <p className="text-xs text-slate-400">
            {queue.length} {queue.length === 1 ? 'track' : 'tracks'} lined up
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close queue"
          className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 hover:bg-white/[0.07] hover:text-white transition-colors"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto vybe-scroll p-4 pb-28 space-y-6">
        {currentTrack && (
          <div>
            <p className="text-xs font-medium text-slate-400 mb-2.5 px-1">Now Playing</p>
            <div className="flex items-center gap-3 rounded-xl bg-white/[0.05] p-2.5 ring-1 ring-inset ring-violet-400/20">
              <Artwork
                artwork={currentTrack.artwork}
                alt={currentTrack.title}
                className="h-12 w-12"
                roundedClass="rounded-lg"
                showMonogram={false}
              />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium text-violet-300 truncate">
                  {currentTrack.title}
                </p>
                <p className="text-xs text-slate-400 truncate mt-0.5">
                  {currentTrack.artist}
                </p>
              </div>
              {isPlaying && <EqualizerBars className="mr-1" />}
            </div>
          </div>
        )}

        <div>
          <p className="text-xs font-medium text-slate-400 mb-2.5 px-1">Next Up</p>
          {upNext.length === 0 ? (
            <p className="px-1 text-xs text-slate-500">
              You have reached the end of this queue.
            </p>
          ) : (
            <div className="space-y-1">
              {upNext.map((track) => (
                <button
                  key={track.id}
                  type="button"
                  onClick={() => onSelectTrack(track)}
                  className="group flex w-full items-center gap-3 rounded-xl p-2 text-left hover:bg-white/[0.05] transition-colors"
                >
                  <div className="relative shrink-0">
                    <Artwork
                      artwork={track.artwork}
                      alt={track.title}
                      className="h-10 w-10"
                      roundedClass="rounded-lg"
                      showMonogram={false}
                    />
                    <span className="absolute inset-0 flex items-center justify-center rounded-lg bg-black/55 opacity-0 group-hover:opacity-100 transition-opacity">
                      <Play className="h-3.5 w-3.5 text-white fill-current ml-0.5" />
                    </span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-slate-100 truncate">
                      {track.title}
                    </p>
                    <p className="text-xs text-slate-400 truncate">{track.artist}</p>
                  </div>
                  <span className="font-mono-tabular text-xs text-slate-500">
                    {formatTime(track.duration)}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
