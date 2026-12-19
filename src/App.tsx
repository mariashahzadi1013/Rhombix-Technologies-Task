import { Compass, Heart, Home, Library, Search } from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AddToPlaylistModal,
  ConfirmModal,
  PlaylistFormModal,
  ToastStack,
} from './components/Modals';
import { PlayerBar } from './components/PlayerBar';
import { QueueDrawer } from './components/QueueDrawer';
import { Sidebar } from './components/Sidebar';
import { TopBar } from './components/TopBar';
import {
  ExploreView,
  FavoritesView,
  HomeView,
  LibraryView,
  PlaylistDetailView,
  PlaylistsView,
  RecentlyPlayedView,
  SearchView,
} from './components/Views';
import { RECOMMENDED_PLAYLISTS, TRACKS, TRACK_MAP, isTrackPlayable } from './data/catalog';
import { useLocalStorage } from './hooks/useLocalStorage';
import {
  ArtworkMotif,
  CategoryId,
  NavView,
  Playlist,
  RecentlyPlayedEntry,
  RepeatMode,
  ToastMessage,
  Track,
} from './types/music';

const PLAYLIST_PALETTES: Array<{
  gradientFrom: string;
  gradientTo: string;
  accent: string;
  motif: ArtworkMotif;
}> = [
  { gradientFrom: '#4c1d95', gradientTo: '#1d4ed8', accent: '#c4b5fd', motif: 'wave' },
  { gradientFrom: '#581c87', gradientTo: '#312e81', accent: '#a78bfa', motif: 'rings' },
  { gradientFrom: '#1e1b4b', gradientTo: '#0284c7', accent: '#7dd3fc', motif: 'prism' },
  { gradientFrom: '#0f172a', gradientTo: '#4c1d95', accent: '#93c5fd', motif: 'horizon' },
];

function makePlaylistArtwork(name: string) {
  const words = name.trim().split(/\s+/).filter(Boolean);
  const monogram =
    words.length >= 2
      ? (words[0][0] + words[1][0]).toUpperCase()
      : (name.slice(0, 2) || 'PL').toUpperCase();
  const palette = PLAYLIST_PALETTES[name.length % PLAYLIST_PALETTES.length];
  return { ...palette, monogram };
}

function shuffleArray<T>(items: T[], keepFirst?: T): T[] {
  const pool = keepFirst ? items.filter((item) => item !== keepFirst) : [...items];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return keepFirst ? [keepFirst, ...pool] : pool;
}

const VIEW_TITLES: Record<NavView, string> = {
  home: 'Home',
  explore: 'Explore',
  search: 'Search',
  library: 'My Library',
  playlists: 'My Playlists',
  'playlist-detail': 'Playlist',
  favorites: 'Favorites',
  recent: 'Recently Played',
};

const STORAGE_KEYS = {
  playlists: 'vybe_music_playlists_v1',
  favorites: 'vybe_music_favorites_v1',
  recent: 'vybe_music_recent_v1',
  volume: 'vybe_music_volume_v1',
  sidebar: 'vybe_music_sidebar_collapsed_v1',
};

export default function App() {
  // Persisted user data
  const [userPlaylists, setUserPlaylists] = useLocalStorage<Playlist[]>(STORAGE_KEYS.playlists, [
    {
      id: 'user-starter-vibes',
      name: 'My Late Night Mix',
      description: 'Personal favorites saved for evening sessions.',
      trackIds: ['midnight-pulse', 'rain-on-shibuya', 'velvet-twilight'],
      createdAt: Date.now() - 86400000,
      artwork: makePlaylistArtwork('My Late Night Mix'),
    },
  ]);
  const [favoriteIds, setFavoriteIds] = useLocalStorage<string[]>(STORAGE_KEYS.favorites, [
    'midnight-pulse',
    'rain-on-shibuya',
  ]);
  const [recentlyPlayed, setRecentlyPlayed] = useLocalStorage<RecentlyPlayedEntry[]>(
    STORAGE_KEYS.recent,
    []
  );
  const [volume, setVolume] = useLocalStorage<number>(STORAGE_KEYS.volume, 0.78);
  const [sidebarCollapsed, setSidebarCollapsed] = useLocalStorage<boolean>(
    STORAGE_KEYS.sidebar,
    false
  );

  // Navigation & filter state
  const [activeView, setActiveView] = useState<NavView>('home');
  const [selectedCategory, setSelectedCategory] = useState<CategoryId | 'all'>('all');
  const [selectedArtistId, setSelectedArtistId] = useState<string | null>(null);
  const [activePlaylistId, setActivePlaylistId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [queueOpen, setQueueOpen] = useState(false);

  // Audio playback state (HTML5 Audio API)
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const mainScrollRef = useRef<HTMLElement | null>(null);
  const pendingAutoPlayRef = useRef(false);

  const playableCatalog = useMemo(() => TRACKS.filter(isTrackPlayable), []);
  const [queue, setQueue] = useState<Track[]>(playableCatalog);
  const [currentTrackId, setCurrentTrackId] = useState<string | null>(playableCatalog[0]?.id ?? null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [audioError, setAudioError] = useState<string | null>(null);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState<number>(TRACKS[0].duration);
  const [isMuted, setIsMuted] = useState(false);
  const [shuffle, setShuffle] = useState(false);
  const [repeatMode, setRepeatMode] = useState<RepeatMode>('all');

  // Modals & Toasts
  const [playlistModal, setPlaylistModal] = useState<{
    open: boolean;
    mode: 'create' | 'rename';
    playlist?: Playlist;
  }>({ open: false, mode: 'create' });
  const [addToPlaylistTrack, setAddToPlaylistTrack] = useState<Track | null>(null);
  const [confirmState, setConfirmState] = useState<{
    open: boolean;
    title: string;
    description: string;
    confirmLabel: string;
    onConfirm: () => void;
  }>({ open: false, title: '', description: '', confirmLabel: 'Confirm', onConfirm: () => {} });
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const allPlaylists = useMemo(
    () => [...userPlaylists, ...RECOMMENDED_PLAYLISTS],
    [userPlaylists]
  );

  const currentTrack = useMemo(
    () => (currentTrackId ? TRACK_MAP[currentTrackId] ?? null : null),
    [currentTrackId]
  );

  const activePlaylist = useMemo(
    () => allPlaylists.find((p) => p.id === activePlaylistId) ?? null,
    [allPlaylists, activePlaylistId]
  );

  const pushToast = useCallback((text: string, tone: ToastMessage['tone'] = 'success') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev.slice(-2), { id, text, tone }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3200);
  }, []);

  const recordRecentlyPlayed = useCallback(
    (trackId: string) => {
      setRecentlyPlayed((prev) => {
        const filtered = prev.filter((entry) => entry.trackId !== trackId);
        return [{ trackId, playedAt: Date.now() }, ...filtered].slice(0, 25);
      });
    },
    [setRecentlyPlayed]
  );

  // Sync HTML5 Audio element volume / mute
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = isMuted ? 0 : Math.min(1, Math.max(0, volume));
    audio.muted = isMuted;
  }, [volume, isMuted]);

  // Safe async play helper
  const safePlay = useCallback(async () => {
    const audio = audioRef.current;
    if (!audio) return;
    try {
      setAudioError(null);
      await audio.play();
      setIsPlaying(true);
    } catch (err) {
      const error = err as DOMException;
      if (error?.name === 'AbortError') return;
      setIsPlaying(false);
      setIsLoading(false);
      setAudioError(
        error?.name === 'NotAllowedError'
          ? 'Click Play to allow audio playback in your browser.'
          : 'Unable to play this audio file. Try again or pick another track.'
      );
    }
  }, []);

  // Load new track when currentTrackId changes
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !currentTrack || !currentTrack.audioUrl || !isTrackPlayable(currentTrack)) return;

    const targetUrl = new URL(currentTrack.audioUrl, window.location.origin).href;
    if (audio.src !== targetUrl) {
      audio.src = currentTrack.audioUrl;
      audio.load();
      setCurrentTime(0);
      setDuration(currentTrack.duration);
      setAudioError(null);
    }

    if (pendingAutoPlayRef.current) {
      pendingAutoPlayRef.current = false;
      setIsLoading(true);
      void safePlay();
    }
  }, [currentTrack, safePlay]);

  // Play or toggle track
  const handlePlayTrack = useCallback(
    (track: Track, contextQueue?: Track[]) => {
      if (!isTrackPlayable(track)) {
        pushToast(
          `"${track.title}" by ${track.artist} — ${track.availabilityNote ?? 'audio preview unavailable.'}`,
          'info'
        );
        return;
      }

      if (contextQueue && contextQueue.length > 0) {
        const playableList = contextQueue.filter(isTrackPlayable);
        if (playableList.length > 0) {
          setQueue(shuffle ? shuffleArray(playableList, track) : playableList);
        }
      }

      if (currentTrackId === track.id) {
        const audio = audioRef.current;
        if (!audio) return;
        if (isPlaying) {
          audio.pause();
          setIsPlaying(false);
        } else {
          void safePlay();
        }
        return;
      }

      pendingAutoPlayRef.current = true;
      setCurrentTrackId(track.id);
      recordRecentlyPlayed(track.id);
    },
    [currentTrackId, isPlaying, shuffle, safePlay, recordRecentlyPlayed, pushToast]
  );

  const handlePlayCollection = useCallback(
    (tracks: Track[], shuffleFirst = false) => {
      const playableList = tracks.filter(isTrackPlayable);
      if (playableList.length === 0) {
        pushToast('No playable audio previews in this selection — licensed streaming required.', 'info');
        return;
      }
      const ordered = shuffleFirst || shuffle ? shuffleArray(playableList) : playableList;
      setQueue(ordered);
      if (shuffleFirst) setShuffle(true);
      pendingAutoPlayRef.current = true;
      setCurrentTrackId(ordered[0].id);
      recordRecentlyPlayed(ordered[0].id);
    },
    [shuffle, recordRecentlyPlayed, pushToast]
  );

  const handlePlayPause = useCallback(() => {
    const audio = audioRef.current;
    if (!audio || !currentTrack) return;
    if (isPlaying) {
      audio.pause();
      setIsPlaying(false);
    } else {
      if (recentlyPlayed[0]?.trackId !== currentTrack.id) {
        recordRecentlyPlayed(currentTrack.id);
      }
      void safePlay();
    }
  }, [currentTrack, isPlaying, recentlyPlayed, recordRecentlyPlayed, safePlay]);

  const handleNext = useCallback(
    (fromEnded = false) => {
      if (queue.length === 0) return;
      const audio = audioRef.current;

      if (fromEnded && repeatMode === 'one' && audio) {
        audio.currentTime = 0;
        void safePlay();
        return;
      }

      const idx = queue.findIndex((t) => t.id === currentTrackId);
      let nextIdx = idx + 1;

      if (shuffle && queue.length > 1) {
        const candidates = queue.filter((t) => t.id !== currentTrackId);
        const pick = candidates[Math.floor(Math.random() * candidates.length)];
        pendingAutoPlayRef.current = true;
        setCurrentTrackId(pick.id);
        recordRecentlyPlayed(pick.id);
        return;
      }

      if (nextIdx >= queue.length) {
        if (repeatMode === 'all' || !fromEnded) {
          nextIdx = 0;
        } else {
          setIsPlaying(false);
          if (audio) audio.currentTime = 0;
          setCurrentTime(0);
          return;
        }
      }

      const nextTrack = queue[nextIdx];
      pendingAutoPlayRef.current = true;
      setCurrentTrackId(nextTrack.id);
      recordRecentlyPlayed(nextTrack.id);
    },
    [queue, currentTrackId, repeatMode, shuffle, safePlay, recordRecentlyPlayed]
  );

  const handlePrev = useCallback(() => {
    const audio = audioRef.current;
    if (!currentTrack || queue.length === 0) return;

    if (audio && audio.currentTime > 3) {
      audio.currentTime = 0;
      setCurrentTime(0);
      return;
    }

    const idx = queue.findIndex((t) => t.id === currentTrackId);
    const prevIdx = idx <= 0 ? queue.length - 1 : idx - 1;
    const prevTrack = queue[prevIdx];
    pendingAutoPlayRef.current = true;
    setCurrentTrackId(prevTrack.id);
    recordRecentlyPlayed(prevTrack.id);
  }, [currentTrack, queue, currentTrackId, recordRecentlyPlayed]);

  const handleSeek = useCallback((time: number) => {
    const audio = audioRef.current;
    if (!audio || !Number.isFinite(time)) return;
    audio.currentTime = Math.max(0, Math.min(time, audio.duration || time));
    setCurrentTime(audio.currentTime);
  }, []);

  const handleVolumeChange = useCallback(
    (val: number) => {
      const clamped = Math.min(1, Math.max(0, val));
      setVolume(clamped);
      if (clamped > 0 && isMuted) setIsMuted(false);
    },
    [isMuted, setVolume]
  );

  const handleToggleMute = useCallback(() => {
    setIsMuted((prev) => !prev);
  }, []);

  const handleToggleShuffle = useCallback(() => {
    setShuffle((prev) => {
      const next = !prev;
      pushToast(next ? 'Shuffle enabled' : 'Shuffle disabled', 'info');
      return next;
    });
  }, [pushToast]);

  const handleCycleRepeat = useCallback(() => {
    setRepeatMode((prev) => {
      const next: RepeatMode = prev === 'off' ? 'all' : prev === 'all' ? 'one' : 'off';
      pushToast(
        next === 'off' ? 'Repeat off' : next === 'all' ? 'Repeat all songs' : 'Repeat current song',
        'info'
      );
      return next;
    });
  }, [pushToast]);

  const handleRetryAudio = useCallback(() => {
    const audio = audioRef.current;
    if (!audio || !currentTrack) return;
    setAudioError(null);
    setIsLoading(true);
    audio.load();
    void safePlay();
  }, [currentTrack, safePlay]);

  // Favorites management
  const handleToggleFavorite = useCallback(
    (trackId: string) => {
      const track = TRACK_MAP[trackId];
      setFavoriteIds((prev) => {
        const exists = prev.includes(trackId);
        if (exists) {
          pushToast(`Removed "${track?.title ?? 'song'}" from Favorites`, 'info');
          return prev.filter((id) => id !== trackId);
        }
        pushToast(`Saved "${track?.title ?? 'song'}" to Favorites`, 'success');
        return [trackId, ...prev];
      });
    },
    [setFavoriteIds, pushToast]
  );

  // Playlists management
  const handleCreateOrRenamePlaylist = useCallback(
    (name: string, description: string) => {
      if (playlistModal.mode === 'create') {
        const newPl: Playlist = {
          id: `user-${Date.now()}`,
          name,
          description,
          trackIds: [],
          createdAt: Date.now(),
          artwork: makePlaylistArtwork(name),
        };
        setUserPlaylists((prev) => [newPl, ...prev]);
        setActivePlaylistId(newPl.id);
        setActiveView('playlist-detail');
        pushToast(`Created playlist "${name}"`, 'success');
      } else if (playlistModal.playlist) {
        const targetId = playlistModal.playlist.id;
        setUserPlaylists((prev) =>
          prev.map((pl) =>
            pl.id === targetId
              ? { ...pl, name, description, artwork: makePlaylistArtwork(name) }
              : pl
          )
        );
        pushToast(`Updated playlist "${name}"`, 'success');
      }
    },
    [playlistModal, setUserPlaylists, pushToast]
  );

  const handleQuickCreatePlaylist = useCallback(
    (name: string, trackId: string) => {
      const newPl: Playlist = {
        id: `user-${Date.now()}`,
        name,
        description: '',
        trackIds: [trackId],
        createdAt: Date.now(),
        artwork: makePlaylistArtwork(name),
      };
      setUserPlaylists((prev) => [newPl, ...prev]);
      pushToast(`Added to new playlist "${name}"`, 'success');
    },
    [setUserPlaylists, pushToast]
  );

  const handleToggleTrackInPlaylist = useCallback(
    (playlistId: string, trackId: string) => {
      const track = TRACK_MAP[trackId];
      const pl = userPlaylists.find((p) => p.id === playlistId);
      if (!pl) return;
      const exists = pl.trackIds.includes(trackId);
      setUserPlaylists((prev) =>
        prev.map((p) =>
          p.id === playlistId
            ? {
                ...p,
                trackIds: exists
                  ? p.trackIds.filter((id) => id !== trackId)
                  : [...p.trackIds, trackId],
              }
            : p
        )
      );
      pushToast(
        exists
          ? `Removed "${track?.title}" from ${pl.name}`
          : `Added "${track?.title}" to ${pl.name}`,
        exists ? 'info' : 'success'
      );
    },
    [userPlaylists, setUserPlaylists, pushToast]
  );

  const handleAddTrackToPlaylist = useCallback(
    (playlistId: string, trackId: string) => {
      const track = TRACK_MAP[trackId];
      const pl = userPlaylists.find((p) => p.id === playlistId);
      if (!pl || pl.trackIds.includes(trackId)) return;
      setUserPlaylists((prev) =>
        prev.map((p) => (p.id === playlistId ? { ...p, trackIds: [...p.trackIds, trackId] } : p))
      );
      pushToast(`Added "${track?.title}" to ${pl.name}`, 'success');
    },
    [userPlaylists, setUserPlaylists, pushToast]
  );

  const handleRemoveTrackFromPlaylist = useCallback(
    (playlistId: string, trackId: string) => {
      const track = TRACK_MAP[trackId];
      const pl = userPlaylists.find((p) => p.id === playlistId);
      setUserPlaylists((prev) =>
        prev.map((p) =>
          p.id === playlistId ? { ...p, trackIds: p.trackIds.filter((id) => id !== trackId) } : p
        )
      );
      pushToast(`Removed "${track?.title}" from ${pl?.name ?? 'playlist'}`, 'info');
    },
    [userPlaylists, setUserPlaylists, pushToast]
  );

  const handleDeletePlaylistRequest = useCallback(
    (playlist: Playlist) => {
      setConfirmState({
        open: true,
        title: `Delete "${playlist.name}"?`,
        description:
          'This removes the playlist from your library permanently. Songs inside will remain available across VYBE MUSIC.',
        confirmLabel: 'Delete Playlist',
        onConfirm: () => {
          setUserPlaylists((prev) => prev.filter((p) => p.id !== playlist.id));
          if (activePlaylistId === playlist.id) {
            setActivePlaylistId(null);
            setActiveView('playlists');
          }
          pushToast(`Deleted playlist "${playlist.name}"`, 'info');
        },
      });
    },
    [activePlaylistId, setUserPlaylists, pushToast]
  );

  const handleClearRecentRequest = useCallback(() => {
    setConfirmState({
      open: true,
      title: 'Clear recently played history?',
      description: 'Your saved playlists and favorite songs will stay intact.',
      confirmLabel: 'Clear History',
      onConfirm: () => {
        setRecentlyPlayed([]);
        pushToast('Recently played history cleared', 'info');
      },
    });
  }, [setRecentlyPlayed, pushToast]);

  // Navigation helpers
  const navigateTo = useCallback((view: NavView) => {
    setActiveView(view);
    if (view === 'explore') {
      setSelectedArtistId(null);
    }
    mainScrollRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleOpenCategory = useCallback((catId: CategoryId) => {
    setSelectedArtistId(null);
    setSelectedCategory(catId);
    setActiveView('explore');
    mainScrollRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleOpenArtist = useCallback((artistId: string) => {
    setSelectedArtistId(artistId);
    setActiveView('explore');
    mainScrollRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleOpenPlaylist = useCallback((playlistId: string) => {
    setActivePlaylistId(playlistId);
    setActiveView('playlist-detail');
    mainScrollRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleSearchChange = useCallback((q: string) => {
    setSearchQuery(q);
    setActiveView('search');
  }, []);

  // Global keyboard shortcuts (Space to play/pause, Ctrl/Cmd+K to focus search)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTyping =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable);

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setActiveView('search');
        searchInputRef.current?.focus();
        return;
      }

      if (e.code === 'Space' && !isTyping && currentTrack) {
        e.preventDefault();
        handlePlayPause();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handlePlayPause, currentTrack]);

  const pageTitle =
    activeView === 'playlist-detail' && activePlaylist
      ? activePlaylist.name
      : VIEW_TITLES[activeView];

  return (
    <div className="relative flex h-dvh w-full flex-col overflow-hidden bg-[#07070b] text-slate-100">
      {/* Subtle ambient background glow (non-intrusive, compositor-safe) */}
      <div
        className="pointer-events-none fixed inset-0 z-0 opacity-45"
        style={{
          background:
            'radial-gradient(ellipse 65% 42% at 22% 0%, rgba(124,58,237,0.16), transparent 65%), radial-gradient(ellipse 52% 38% at 88% 12%, rgba(37,99,235,0.14), transparent 62%)',
        }}
        aria-hidden="true"
      />

      {/* Hidden real HTML5 Audio Engine */}
      <audio
        ref={audioRef}
        preload="metadata"
        onLoadStart={() => {
          if (pendingAutoPlayRef.current || isPlaying) setIsLoading(true);
        }}
        onCanPlay={() => setIsLoading(false)}
        onWaiting={() => setIsLoading(true)}
        onPlaying={() => {
          setIsLoading(false);
          setIsPlaying(true);
          setAudioError(null);
        }}
        onPause={() => setIsPlaying(false)}
        onLoadedMetadata={(e) => {
          const el = e.currentTarget;
          if (Number.isFinite(el.duration) && el.duration > 0) {
            setDuration(el.duration);
          }
        }}
        onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
        onEnded={() => handleNext(true)}
        onError={() => {
          setIsPlaying(false);
          setIsLoading(false);
          setAudioError('Audio could not be loaded right now. Click Retry to reconnect.');
        }}
      />

      {/* Main layout frame */}
      <div className="relative z-10 flex flex-1 min-h-0 overflow-hidden">
        <Sidebar
          activeView={activeView}
          activePlaylistId={activePlaylistId}
          collapsed={sidebarCollapsed}
          mobileOpen={mobileMenuOpen}
          playlists={userPlaylists}
          favoritesCount={favoriteIds.length}
          recentCount={recentlyPlayed.length}
          onSelectView={navigateTo}
          onOpenPlaylist={handleOpenPlaylist}
          onToggleCollapse={() => setSidebarCollapsed((c) => !c)}
          onCloseMobile={() => setMobileMenuOpen(false)}
          onOpenCreatePlaylist={() => setPlaylistModal({ open: true, mode: 'create' })}
        />

        <div className="flex flex-1 min-w-0 flex-col overflow-hidden">
          <TopBar
            activeView={activeView}
            pageTitle={pageTitle}
            searchQuery={searchQuery}
            searchInputRef={searchInputRef}
            onSearchChange={handleSearchChange}
            onFocusSearch={() => setActiveView('search')}
            onOpenMobileMenu={() => setMobileMenuOpen(true)}
            onOpenCreatePlaylist={() => setPlaylistModal({ open: true, mode: 'create' })}
            onBack={() => navigateTo('playlists')}
          />

          <main
            ref={mainScrollRef}
            className="flex-1 overflow-y-auto vybe-scroll px-4 sm:px-6 lg:px-8 py-6 sm:py-8"
          >
            <div className="mx-auto w-full max-w-[1320px] pb-6">
              {activeView === 'home' && (
                <HomeView
                  currentTrack={currentTrack}
                  isPlaying={isPlaying}
                  favoriteIds={favoriteIds}
                  recentlyPlayed={recentlyPlayed}
                  onPlayTrack={handlePlayTrack}
                  onPlayCollection={handlePlayCollection}
                  onToggleFavorite={handleToggleFavorite}
                  onAddToPlaylist={setAddToPlaylistTrack}
                  onOpenCategory={handleOpenCategory}
                  onOpenArtist={handleOpenArtist}
                  onOpenPlaylist={handleOpenPlaylist}
                  onGoExplore={() => navigateTo('explore')}
                  onGoRecent={() => navigateTo('recent')}
                  onQuickSearch={handleSearchChange}
                />
              )}

              {activeView === 'explore' && (
                <ExploreView
                  selectedCategory={selectedCategory}
                  selectedArtistId={selectedArtistId}
                  currentTrack={currentTrack}
                  isPlaying={isPlaying}
                  favoriteIds={favoriteIds}
                  onSelectCategory={setSelectedCategory}
                  onClearArtist={() => setSelectedArtistId(null)}
                  onPlayTrack={handlePlayTrack}
                  onPlayCollection={handlePlayCollection}
                  onToggleFavorite={handleToggleFavorite}
                  onAddToPlaylist={setAddToPlaylistTrack}
                />
              )}

              {activeView === 'search' && (
                <SearchView
                  query={searchQuery}
                  allPlaylists={allPlaylists}
                  currentTrack={currentTrack}
                  isPlaying={isPlaying}
                  favoriteIds={favoriteIds}
                  onQueryChange={setSearchQuery}
                  onPlayTrack={handlePlayTrack}
                  onPlayCollection={handlePlayCollection}
                  onToggleFavorite={handleToggleFavorite}
                  onAddToPlaylist={setAddToPlaylistTrack}
                  onOpenArtist={handleOpenArtist}
                  onOpenCategory={handleOpenCategory}
                  onOpenPlaylist={handleOpenPlaylist}
                />
              )}

              {activeView === 'library' && (
                <LibraryView
                  playlists={userPlaylists}
                  favoriteIds={favoriteIds}
                  recentlyPlayed={recentlyPlayed}
                  currentTrack={currentTrack}
                  isPlaying={isPlaying}
                  onPlayTrack={handlePlayTrack}
                  onPlayCollection={handlePlayCollection}
                  onToggleFavorite={handleToggleFavorite}
                  onAddToPlaylist={setAddToPlaylistTrack}
                  onOpenPlaylist={handleOpenPlaylist}
                  onCreatePlaylist={() => setPlaylistModal({ open: true, mode: 'create' })}
                  onGoFavorites={() => navigateTo('favorites')}
                  onGoRecent={() => navigateTo('recent')}
                />
              )}

              {activeView === 'playlists' && (
                <PlaylistsView
                  playlists={userPlaylists}
                  onOpenPlaylist={handleOpenPlaylist}
                  onPlayCollection={handlePlayCollection}
                  onCreatePlaylist={() => setPlaylistModal({ open: true, mode: 'create' })}
                />
              )}

              {activeView === 'playlist-detail' && activePlaylist && (
                <PlaylistDetailView
                  playlist={activePlaylist}
                  currentTrack={currentTrack}
                  isPlaying={isPlaying}
                  favoriteIds={favoriteIds}
                  onPlayTrack={handlePlayTrack}
                  onPlayCollection={handlePlayCollection}
                  onToggleFavorite={handleToggleFavorite}
                  onAddToPlaylist={setAddToPlaylistTrack}
                  onRemoveTrack={handleRemoveTrackFromPlaylist}
                  onAddTrack={handleAddTrackToPlaylist}
                  onRenamePlaylist={(pl) =>
                    setPlaylistModal({ open: true, mode: 'rename', playlist: pl })
                  }
                  onDeletePlaylist={handleDeletePlaylistRequest}
                />
              )}

              {activeView === 'playlist-detail' && !activePlaylist && (
                <PlaylistsView
                  playlists={userPlaylists}
                  onOpenPlaylist={handleOpenPlaylist}
                  onPlayCollection={handlePlayCollection}
                  onCreatePlaylist={() => setPlaylistModal({ open: true, mode: 'create' })}
                />
              )}

              {activeView === 'favorites' && (
                <FavoritesView
                  favoriteIds={favoriteIds}
                  currentTrack={currentTrack}
                  isPlaying={isPlaying}
                  onPlayTrack={handlePlayTrack}
                  onPlayCollection={handlePlayCollection}
                  onToggleFavorite={handleToggleFavorite}
                  onAddToPlaylist={setAddToPlaylistTrack}
                  onGoExplore={() => navigateTo('explore')}
                />
              )}

              {activeView === 'recent' && (
                <RecentlyPlayedView
                  recentlyPlayed={recentlyPlayed}
                  currentTrack={currentTrack}
                  isPlaying={isPlaying}
                  favoriteIds={favoriteIds}
                  onPlayTrack={handlePlayTrack}
                  onPlayCollection={handlePlayCollection}
                  onToggleFavorite={handleToggleFavorite}
                  onAddToPlaylist={setAddToPlaylistTrack}
                  onClearHistory={handleClearRecentRequest}
                  onGoExplore={() => navigateTo('explore')}
                />
              )}
            </div>
          </main>
        </div>
      </div>

      {/* Persistent HTML5 Audio Player Bar */}
      <PlayerBar
        currentTrack={currentTrack}
        isPlaying={isPlaying}
        isLoading={isLoading}
        audioError={audioError}
        currentTime={currentTime}
        duration={duration}
        volume={volume}
        isMuted={isMuted}
        shuffle={shuffle}
        repeatMode={repeatMode}
        isFavorite={currentTrack ? favoriteIds.includes(currentTrack.id) : false}
        queueOpen={queueOpen}
        onPlayPause={handlePlayPause}
        onNext={() => handleNext(false)}
        onPrev={handlePrev}
        onSeek={handleSeek}
        onVolumeChange={handleVolumeChange}
        onToggleMute={handleToggleMute}
        onToggleShuffle={handleToggleShuffle}
        onCycleRepeat={handleCycleRepeat}
        onToggleFavorite={handleToggleFavorite}
        onAddToPlaylist={setAddToPlaylistTrack}
        onToggleQueue={() => setQueueOpen((q) => !q)}
        onRetryAudio={handleRetryAudio}
      />

      {/* Compact Mobile Bottom Navigation */}
      <nav
        aria-label="Mobile navigation"
        className="relative z-30 flex lg:hidden h-[56px] shrink-0 items-center justify-around border-t border-white/[0.06] bg-[#08080e]"
      >
        {(
          [
            { id: 'home', label: 'Home', icon: Home },
            { id: 'explore', label: 'Explore', icon: Compass },
            { id: 'search', label: 'Search', icon: Search },
            { id: 'library', label: 'Library', icon: Library },
            { id: 'favorites', label: 'Likes', icon: Heart },
          ] as const
        ).map((item) => {
          const Icon = item.icon;
          const active =
            activeView === item.id ||
            (item.id === 'library' &&
              (activeView === 'playlists' || activeView === 'playlist-detail'));
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => navigateTo(item.id)}
              aria-current={active ? 'page' : undefined}
              className={`flex flex-1 flex-col items-center justify-center gap-0.5 py-1.5 text-[11px] font-medium transition-colors ${
                active ? 'text-violet-300' : 'text-slate-500 hover:text-slate-300'
              }`}
            >
              <Icon className="h-[18px] w-[18px]" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Queue Drawer */}
      <QueueDrawer
        open={queueOpen}
        queue={queue}
        currentTrack={currentTrack}
        isPlaying={isPlaying}
        onClose={() => setQueueOpen(false)}
        onSelectTrack={(track) => handlePlayTrack(track)}
      />

      {/* Modals */}
      <PlaylistFormModal
        open={playlistModal.open}
        mode={playlistModal.mode}
        initialName={playlistModal.playlist?.name}
        initialDescription={playlistModal.playlist?.description}
        onClose={() => setPlaylistModal((prev) => ({ ...prev, open: false }))}
        onSubmit={handleCreateOrRenamePlaylist}
      />

      <AddToPlaylistModal
        track={addToPlaylistTrack}
        playlists={userPlaylists}
        onClose={() => setAddToPlaylistTrack(null)}
        onToggleTrackInPlaylist={handleToggleTrackInPlaylist}
        onQuickCreatePlaylist={handleQuickCreatePlaylist}
      />

      <ConfirmModal
        open={confirmState.open}
        title={confirmState.title}
        description={confirmState.description}
        confirmLabel={confirmState.confirmLabel}
        onConfirm={confirmState.onConfirm}
        onClose={() => setConfirmState((prev) => ({ ...prev, open: false }))}
      />

      <ToastStack
        toasts={toasts}
        onDismiss={(id) => setToasts((prev) => prev.filter((t) => t.id !== id))}
      />
    </div>
  );
}
