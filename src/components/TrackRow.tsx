import { Heart, ListPlus, Pause, Play, Trash2, VolumeX } from 'lucide-react';
import { CATEGORY_MAP, formatTime, isTrackPlayable } from '../data/catalog';
import { Track } from '../types/music';
import { Artwork } from './Artwork';

interface TrackRowProps {
  track: Track;
  index: number;
  isCurrent: boolean;
  isPlaying: boolean;
  isFavorite: boolean;
  secondaryMeta?: string;
  showAlbum?: boolean;
  onPlayToggle: (track: Track) => void;
  onToggleFavorite: (trackId: string) => void;
  onAddToPlaylist: (track: Track) => void;
  onRemoveFromPlaylist?: (trackId: string) => void;
}

export function EqualizerBars({ className = '' }: { className?: string }) {
  return (
    <span className={`inline-flex items-end gap-[2.5px] h-3.5 ${className}`} aria-hidden="true">
      <span className="w-[3px] h-full rounded-full bg-violet-400 eq-bar-1" />
      <span className="w-[3px] h-full rounded-full bg-indigo-400 eq-bar-2" />
      <span className="w-[3px] h-full rounded-full bg-blue-400 eq-bar-3" />
    </span>
  );
}

export function TrackRow({
  track,
  index,
  isCurrent,
  isPlaying,
  isFavorite,
  secondaryMeta,
  showAlbum = true,
  onPlayToggle,
  onToggleFavorite,
  onAddToPlaylist,
  onRemoveFromPlaylist,
}: TrackRowProps) {
  const categoryName = CATEGORY_MAP[track.category]?.name ?? track.category;
  const playable = isTrackPlayable(track);

  return (
    <div
      className={`group grid items-center gap-3 rounded-xl px-3 py-2.5 transition-colors duration-150 ${
        showAlbum
          ? 'grid-cols-[28px_minmax(0,1fr)_auto] md:grid-cols-[32px_minmax(0,1.4fr)_minmax(0,1fr)_auto]'
          : 'grid-cols-[28px_minmax(0,1fr)_auto]'
      } ${
        isCurrent && playable
          ? 'bg-gradient-to-r from-violet-600/15 via-indigo-600/10 to-transparent ring-1 ring-inset ring-violet-400/20'
          : 'hover:bg-white/[0.045]'
      }`}
    >
      {/* Index / Play toggle */}
      <div className="flex items-center justify-center">
        <button
          type="button"
          onClick={() => onPlayToggle(track)}
          aria-label={
            !playable
              ? `${track.title} audio unavailable`
              : isCurrent && isPlaying
                ? `Pause ${track.title}`
                : `Play ${track.title}`
          }
          title={!playable ? track.availabilityNote ?? 'Audio unavailable' : undefined}
          className={`flex h-7 w-7 items-center justify-center rounded-lg transition-colors ${
            playable ? 'text-slate-400 hover:text-white' : 'text-slate-600 hover:text-slate-400'
          }`}
        >
          {!playable ? (
            <>
              <span className="font-mono-tabular text-xs group-hover:hidden text-slate-600">
                {index + 1}
              </span>
              <VolumeX className="hidden h-3.5 w-3.5 group-hover:block text-slate-400" />
            </>
          ) : isCurrent && isPlaying ? (
            <>
              <span className="group-hover:hidden">
                <EqualizerBars />
              </span>
              <Pause className="hidden h-4 w-4 group-hover:block text-white fill-current" />
            </>
          ) : (
            <>
              <span
                className={`font-mono-tabular text-xs group-hover:hidden ${
                  isCurrent ? 'text-violet-300 font-medium' : 'text-slate-500'
                }`}
              >
                {index + 1}
              </span>
              <Play className="hidden h-4 w-4 group-hover:block text-white fill-current ml-0.5" />
            </>
          )}
        </button>
      </div>

      {/* Artwork + Title / Artist */}
      <button
        type="button"
        onClick={() => onPlayToggle(track)}
        className="flex items-center gap-3 min-w-0 text-left"
        title={!playable ? track.availabilityNote ?? 'Audio unavailable' : undefined}
      >
        <Artwork
          artwork={track.artwork}
          alt={`${track.title} album cover`}
          className={`h-11 w-11 ${playable ? '' : 'opacity-80'}`}
          roundedClass="rounded-lg"
          showMonogram={false}
        />
        <div className="min-w-0 flex-1">
          <p
            className={`text-sm font-medium truncate ${
              isCurrent && playable
                ? 'text-violet-300'
                : playable
                  ? 'text-slate-100'
                  : 'text-slate-300'
            }`}
          >
            {track.title}
          </p>
          <p className="text-xs text-slate-400 truncate mt-0.5">
            {track.artist}
            <span className="mx-1.5 text-slate-600" aria-hidden="true">·</span>
            <span>{categoryName}</span>
            {!playable && (
              <>
                <span className="mx-1.5 text-slate-600" aria-hidden="true">·</span>
                <span className="text-amber-300/80">Audio unavailable</span>
              </>
            )}
            {playable && secondaryMeta && (
              <>
                <span className="mx-1.5 text-slate-600" aria-hidden="true">·</span>
                <span className="text-slate-500">{secondaryMeta}</span>
              </>
            )}
          </p>
        </div>
      </button>

      {/* Album column (desktop) */}
      {showAlbum && (
        <div className="hidden md:block min-w-0 pr-4">
          <p className="text-xs text-slate-400 truncate">{track.album}</p>
        </div>
      )}

      {/* Actions & duration */}
      <div className="flex items-center gap-1 sm:gap-2 shrink-0">
        <button
          type="button"
          onClick={() => onToggleFavorite(track.id)}
          aria-label={
            isFavorite
              ? `Remove ${track.title} from favorites`
              : `Add ${track.title} to favorites`
          }
          className={`flex h-9 w-9 items-center justify-center rounded-lg transition-colors ${
            isFavorite
              ? 'text-violet-400 hover:bg-violet-500/10'
              : 'text-slate-500 hover:bg-white/[0.06] hover:text-slate-200 sm:opacity-70 sm:group-hover:opacity-100'
          }`}
          title={isFavorite ? 'Remove from Favorites' : 'Add to Favorites'}
        >
          <Heart className={`h-4 w-4 ${isFavorite ? 'fill-current' : ''}`} />
        </button>

        <button
          type="button"
          onClick={() => onAddToPlaylist(track)}
          aria-label={`Add ${track.title} to a playlist`}
          className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 hover:bg-white/[0.06] hover:text-slate-200 sm:opacity-70 sm:group-hover:opacity-100 transition-colors"
          title="Add to playlist"
        >
          <ListPlus className="h-4 w-4" />
        </button>

        {onRemoveFromPlaylist && (
          <button
            type="button"
            onClick={() => onRemoveFromPlaylist(track.id)}
            aria-label={`Remove ${track.title} from playlist`}
            className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 hover:bg-rose-500/10 hover:text-rose-400 transition-colors"
            title="Remove from playlist"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        )}

        <span className="font-mono-tabular text-xs text-slate-500 w-10 text-right hidden sm:inline-block">
          {formatTime(track.duration)}
        </span>
      </div>
    </div>
  );
}
