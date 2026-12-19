import { Check, CheckCircle2, Info, Plus, X, AlertTriangle } from 'lucide-react';
import { FormEvent, useEffect, useState } from 'react';
import { Playlist, ToastMessage, Track } from '../types/music';
import { Artwork } from './Artwork';

interface PlaylistFormModalProps {
  open: boolean;
  mode: 'create' | 'rename';
  initialName?: string;
  initialDescription?: string;
  onClose: () => void;
  onSubmit: (name: string, description: string) => void;
}

export function PlaylistFormModal({
  open,
  mode,
  initialName = '',
  initialDescription = '',
  onClose,
  onSubmit,
}: PlaylistFormModalProps) {
  const [name, setName] = useState(initialName);
  const [description, setDescription] = useState(initialDescription);
  const [error, setError] = useState('');

  useEffect(() => {
    if (open) {
      setName(initialName);
      setDescription(initialDescription);
      setError('');
    }
  }, [open, initialName, initialDescription]);

  if (!open) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) {
      setError('Please enter a playlist name.');
      return;
    }
    onSubmit(trimmed, description.trim());
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="playlist-modal-title"
    >
      <div
        className="fixed inset-0 bg-black/75 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden="true"
      />
      <form
        onSubmit={handleSubmit}
        className="relative z-10 w-full max-w-md rounded-2xl border border-white/[0.1] bg-[#11111a] p-6 shadow-2xl space-y-5 vybe-view-enter"
      >
        <div className="flex items-center justify-between">
          <h2 id="playlist-modal-title" className="font-display text-xl font-semibold text-white">
            {mode === 'create' ? 'Create Playlist' : 'Edit Playlist'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-white/[0.06] hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-4">
          <div>
            <label htmlFor="playlist-name-input" className="block text-xs font-medium text-slate-300 mb-1.5">
              Playlist Name
            </label>
            <input
              id="playlist-name-input"
              type="text"
              autoFocus
              maxLength={48}
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (error) setError('');
              }}
              placeholder="e.g. Late Night Coding"
              className="h-11 w-full rounded-xl bg-white/[0.05] px-3.5 text-sm text-white placeholder:text-slate-500 ring-1 ring-inset ring-white/[0.1] focus:ring-violet-400/60"
            />
            {error && <p className="mt-1.5 text-xs text-rose-400">{error}</p>}
          </div>

          <div>
            <label htmlFor="playlist-desc-input" className="block text-xs font-medium text-slate-300 mb-1.5">
              Description (optional)
            </label>
            <textarea
              id="playlist-desc-input"
              rows={2}
              maxLength={140}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Add a mood note for this collection"
              className="w-full resize-none rounded-xl bg-white/[0.05] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 ring-1 ring-inset ring-white/[0.1] focus:ring-violet-400/60"
            />
          </div>
        </div>

        <div className="flex items-center justify-end gap-2.5 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="h-10 rounded-xl px-4 text-sm font-medium text-slate-300 hover:bg-white/[0.06] hover:text-white transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="h-10 rounded-xl vybe-gradient-bg px-5 text-sm font-semibold text-white hover:brightness-110 transition-all"
          >
            {mode === 'create' ? 'Create Playlist' : 'Save Changes'}
          </button>
        </div>
      </form>
    </div>
  );
}

interface AddToPlaylistModalProps {
  track: Track | null;
  playlists: Playlist[];
  onClose: () => void;
  onToggleTrackInPlaylist: (playlistId: string, trackId: string) => void;
  onQuickCreatePlaylist: (name: string, trackId: string) => void;
}

export function AddToPlaylistModal({
  track,
  playlists,
  onClose,
  onToggleTrackInPlaylist,
  onQuickCreatePlaylist,
}: AddToPlaylistModalProps) {
  const [newName, setNewName] = useState('');

  useEffect(() => {
    if (track) setNewName('');
  }, [track]);

  if (!track) return null;

  const handleQuickCreate = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = newName.trim();
    if (!trimmed) return;
    onQuickCreatePlaylist(trimmed, track.id);
    setNewName('');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-playlist-title"
    >
      <div
        className="fixed inset-0 bg-black/75 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden="true"
      />
      <div className="relative z-10 w-full max-w-md rounded-2xl border border-white/[0.1] bg-[#11111a] p-6 shadow-2xl space-y-5 vybe-view-enter">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <Artwork
              artwork={track.artwork}
              alt={track.title}
              className="h-12 w-12"
              roundedClass="rounded-lg"
              showMonogram={false}
            />
            <div className="min-w-0">
              <h2 id="add-playlist-title" className="font-display text-lg font-semibold text-white">
                Add to Playlist
              </h2>
              <p className="text-xs text-slate-400 truncate">
                {track.title} · {track.artist}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-white/[0.06] hover:text-white shrink-0"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleQuickCreate} className="flex gap-2">
          <input
            type="text"
            value={newName}
            maxLength={48}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="New playlist name..."
            aria-label="New playlist name"
            className="h-10 flex-1 rounded-xl bg-white/[0.05] px-3.5 text-sm text-white placeholder:text-slate-500 ring-1 ring-inset ring-white/[0.1] focus:ring-violet-400/60"
          />
          <button
            type="submit"
            disabled={!newName.trim()}
            className="flex h-10 items-center gap-1.5 rounded-xl bg-white/[0.09] px-3.5 text-xs font-semibold text-white hover:bg-white/[0.15] disabled:opacity-40 transition-colors whitespace-nowrap shrink-0"
          >
            <Plus className="h-3.5 w-3.5" />
            Create
          </button>
        </form>

        <div className="max-h-60 overflow-y-auto vybe-scroll space-y-1.5">
          {playlists.length === 0 ? (
            <p className="py-6 text-center text-sm text-slate-500">
              No custom playlists yet. Create one above to save this track.
            </p>
          ) : (
            playlists.map((pl) => {
              const hasTrack = pl.trackIds.includes(track.id);
              return (
                <button
                  key={pl.id}
                  type="button"
                  onClick={() => onToggleTrackInPlaylist(pl.id, track.id)}
                  className={`flex w-full items-center justify-between gap-3 rounded-xl px-3.5 py-2.5 text-left transition-colors ${
                    hasTrack
                      ? 'bg-violet-600/20 text-white ring-1 ring-inset ring-violet-400/35'
                      : 'bg-white/[0.03] text-slate-200 hover:bg-white/[0.07]'
                  }`}
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium truncate">{pl.name}</p>
                    <p className="text-xs text-slate-400">
                      {pl.trackIds.length} {pl.trackIds.length === 1 ? 'song' : 'songs'}
                    </p>
                  </div>
                  <span
                    className={`flex h-6 w-6 items-center justify-center rounded-md shrink-0 ${
                      hasTrack ? 'vybe-gradient-bg text-white' : 'bg-white/[0.08] text-transparent'
                    }`}
                  >
                    <Check className="h-3.5 w-3.5" />
                  </span>
                </button>
              );
            })
          )}
        </div>

        <div className="flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="h-9 rounded-xl px-4 text-xs font-medium text-slate-300 hover:bg-white/[0.07] hover:text-white"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}

interface ConfirmModalProps {
  open: boolean;
  title: string;
  description: string;
  confirmLabel: string;
  onConfirm: () => void;
  onClose: () => void;
}

export function ConfirmModal({
  open,
  title,
  description,
  confirmLabel,
  onConfirm,
  onClose,
}: ConfirmModalProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-modal-title"
    >
      <div
        className="fixed inset-0 bg-black/75 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden="true"
      />
      <div className="relative z-10 w-full max-w-sm rounded-2xl border border-white/[0.1] bg-[#11111a] p-6 shadow-2xl space-y-4 vybe-view-enter">
        <h2 id="confirm-modal-title" className="font-display text-lg font-semibold text-white">
          {title}
        </h2>
        <p className="text-sm text-slate-400 leading-relaxed">{description}</p>
        <div className="flex items-center justify-end gap-2.5 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="h-9 rounded-xl px-4 text-sm font-medium text-slate-300 hover:bg-white/[0.06] hover:text-white"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => {
              onConfirm();
              onClose();
            }}
            className="h-9 rounded-xl bg-rose-600 px-4 text-sm font-semibold text-white hover:bg-rose-500 transition-colors"
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

export function ToastStack({
  toasts,
  onDismiss,
}: {
  toasts: ToastMessage[];
  onDismiss: (id: string) => void;
}) {
  if (toasts.length === 0) return null;

  return (
    <div
      className="pointer-events-none fixed bottom-24 right-4 sm:right-6 z-50 flex flex-col items-end gap-2"
      aria-live="polite"
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`pointer-events-auto flex items-center gap-2.5 rounded-xl border px-4 py-2.5 text-sm font-medium shadow-2xl vybe-glass-strong vybe-view-enter ${
            toast.tone === 'error'
              ? 'border-rose-500/30 text-rose-100'
              : toast.tone === 'success'
                ? 'border-violet-400/30 text-white'
                : 'border-white/[0.12] text-slate-100'
          }`}
        >
          {toast.tone === 'error' ? (
            <AlertTriangle className="h-4 w-4 text-rose-400 shrink-0" />
          ) : toast.tone === 'success' ? (
            <CheckCircle2 className="h-4 w-4 text-violet-400 shrink-0" />
          ) : (
            <Info className="h-4 w-4 text-blue-400 shrink-0" />
          )}
          <span>{toast.text}</span>
          <button
            type="button"
            onClick={() => onDismiss(toast.id)}
            aria-label="Dismiss notification"
            className="ml-1 text-slate-400 hover:text-white"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      ))}
    </div>
  );
}
