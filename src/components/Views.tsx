import {
  ArrowRight,
  Clock,
  Disc3,
  Heart,
  ListMusic,
  Pause,
  Pencil,
  Play,
  Plus,
  Search,
  Shuffle,
  Trash2,
  X,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  ARTISTS,
  CATEGORIES,
  CATEGORY_MAP,
  HERO_IMAGE,
  RECOMMENDED_PLAYLISTS,
  TRACKS,
  TRACK_MAP,
  formatRelativeTime,
  getTotalDuration,
  isTrackPlayable,
  trackMatchesCategory,
  trackMatchesQuery,
} from '../data/catalog';
import { Artist, CategoryId, Playlist, RecentlyPlayedEntry, Track } from '../types/music';
import { Artwork } from './Artwork';
import { TrackRow } from './TrackRow';

interface SharedPlaybackProps {
  currentTrack: Track | null;
  isPlaying: boolean;
  favoriteIds: string[];
  onPlayTrack: (track: Track, contextQueue?: Track[]) => void;
  onPlayCollection: (tracks: Track[], shuffleFirst?: boolean) => void;
  onToggleFavorite: (trackId: string) => void;
  onAddToPlaylist: (track: Track) => void;
}

/* -------------------------------------------------------------------------- */
/*                                 HOME VIEW                                  */
/* -------------------------------------------------------------------------- */

interface HomeViewProps extends SharedPlaybackProps {
  recentlyPlayed: RecentlyPlayedEntry[];
  onOpenCategory: (id: CategoryId) => void;
  onOpenArtist: (artistId: string) => void;
  onOpenPlaylist: (playlistId: string) => void;
  onGoExplore: () => void;
  onGoRecent: () => void;
  onQuickSearch: (query: string) => void;
}

export function HomeView({
  currentTrack,
  isPlaying,
  favoriteIds,
  recentlyPlayed,
  onPlayTrack,
  onPlayCollection,
  onToggleFavorite,
  onAddToPlaylist,
  onOpenCategory,
  onOpenArtist,
  onOpenPlaylist,
  onGoExplore,
  onGoRecent,
  onQuickSearch,
}: HomeViewProps) {
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [homeQuery, setHomeQuery] = useState('');

  const featuredTrack = TRACKS.find((t) => t.featured) ?? TRACKS[0];
  const trendingTracks = useMemo(
    () => TRACKS.filter((t) => t.trending && isTrackPlayable(t)).slice(0, 6),
    []
  );
  const featuredCatalogShowcase = useMemo(() => {
    const ids = [
      'smw-legend',
      'smw-295',
      'mc-saiyaara',
      'as-tum-hi-ho',
      'aa-tera-hone-laga-hoon',
      'ap-excuses',
      'shubh-elevated',
      'dd-goat',
      'ts-cruel-summer',
      'tw-blinding-lights',
      'jb-peaches',
      'es-shape-of-you',
    ];
    return ids.map((id) => TRACK_MAP[id]).filter(Boolean);
  }, []);
  const recentTracks = useMemo(
    () =>
      recentlyPlayed
        .map((r) => ({ entry: r, track: TRACK_MAP[r.trackId] }))
        .filter((x): x is { entry: RecentlyPlayedEntry; track: Track } => Boolean(x.track))
        .slice(0, 5),
    [recentlyPlayed]
  );

  const isFeaturedPlaying = currentTrack?.id === featuredTrack.id && isPlaying;

  return (
    <div className="space-y-12 vybe-view-enter">
      {/* Hero Banner */}
      <section className="relative overflow-hidden rounded-3xl border border-white/[0.08] bg-[#0e0e18] min-h-[340px] sm:min-h-[380px] flex items-end">
        {!heroImgFailed && (
          <img
            src={HERO_IMAGE}
            alt="VYBE MUSIC luxury dark studio"
            referrerPolicy="no-referrer"
            onError={() => setHeroImgFailed(true)}
            className="absolute inset-0 h-full w-full object-cover object-center"
          />
        )}
        <div
          className="absolute inset-0 bg-gradient-to-r from-[#07070b] via-[#07070b]/82 to-[#07070b]/35"
          aria-hidden="true"
        />
        <div
          className="absolute inset-0 bg-gradient-to-t from-[#07070b]/92 via-transparent to-violet-950/20"
          aria-hidden="true"
        />

        <div className="relative z-10 flex w-full flex-col lg:flex-row lg:items-end justify-between gap-8 p-7 sm:p-10 lg:p-12">
          <div className="max-w-xl space-y-5">
            <p className="text-sm font-medium text-violet-300">
              Your Music. Your Mood. Your Vibe.
            </p>
            <h1
              className="font-display font-bold tracking-tight text-white leading-[1.05]"
              style={{ fontSize: 'clamp(2.4rem, 5vw, 4rem)', textWrap: 'balance' }}
            >
              Feel Every <span className="vybe-gradient-text">Beat.</span>
            </h1>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-md">
              Stream curated soundscapes across Pop, Lo-Fi, Hip-Hop, Classical, and more—built
              for uninterrupted listening and personal playlists.
            </p>

            {/* Quick inline search bar on Home */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (homeQuery.trim()) onQuickSearch(homeQuery.trim());
              }}
              className="flex items-center gap-2 max-w-md"
            >
              <div className="relative flex-1 sm:hidden">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={homeQuery}
                  onChange={(e) => setHomeQuery(e.target.value)}
                  placeholder="Search songs or moods..."
                  className="h-11 w-full rounded-xl bg-black/45 pl-9 pr-3 text-sm text-white placeholder:text-slate-400 ring-1 ring-inset ring-white/15 backdrop-blur-md"
                />
              </div>
            </form>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => onPlayTrack(featuredTrack, TRACKS)}
                className="flex h-12 items-center gap-2.5 rounded-xl vybe-gradient-bg px-6 text-sm font-semibold text-white shadow-xl shadow-violet-950/50 hover:brightness-110 active:scale-[0.98] transition-all whitespace-nowrap shrink-0"
              >
                {isFeaturedPlaying ? (
                  <>
                    <Pause className="h-4 w-4 fill-current" />
                    Pause Featured
                  </>
                ) : (
                  <>
                    <Play className="h-4 w-4 fill-current" />
                    Play Featured
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={onGoExplore}
                className="flex h-12 items-center gap-2 rounded-xl bg-white/[0.08] px-5 text-sm font-semibold text-white ring-1 ring-inset ring-white/[0.14] backdrop-blur-md hover:bg-white/[0.14] transition-colors whitespace-nowrap shrink-0"
              >
                Explore Moods
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Featured Track glass card */}
          <div className="hidden md:flex items-center gap-4 rounded-2xl vybe-glass border border-white/[0.12] p-3.5 max-w-xs w-full shrink-0">
            <Artwork
              artwork={featuredTrack.artwork}
              alt={featuredTrack.title}
              className="h-20 w-20"
              roundedClass="rounded-xl"
              showMonogram={false}
            />
            <div className="min-w-0 flex-1">
              <p className="text-xs font-medium text-violet-300">Featured Release</p>
              <p className="font-display text-base font-semibold text-white truncate mt-0.5">
                {featuredTrack.title}
              </p>
              <p className="text-xs text-slate-400 truncate mt-0.5">
                {featuredTrack.artist} · {featuredTrack.plays}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Music Categories */}
      <section className="space-y-5">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-xl sm:text-2xl font-semibold text-white">
              Browse by Mood
            </h2>
            <p className="text-sm text-slate-400 mt-1">
              Eight curated genres ready to play instantly
            </p>
          </div>
          <button
            type="button"
            onClick={onGoExplore}
            className="text-xs sm:text-sm font-medium text-violet-300 hover:text-violet-200 whitespace-nowrap shrink-0 transition-colors"
          >
            View all
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-4">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => onOpenCategory(cat.id)}
              className="group relative overflow-hidden rounded-2xl p-4 sm:p-5 text-left h-[112px] sm:h-[124px] flex flex-col justify-between transition-transform duration-200 hover:-translate-y-0.5 focus-visible:ring-2 focus-visible:ring-violet-400"
              style={{
                background: `linear-gradient(135deg, ${cat.gradientFrom} 0%, ${cat.gradientTo} 100%)`,
              }}
            >
              {cat.image && (
                <img
                  src={cat.image}
                  alt=""
                  aria-hidden="true"
                  referrerPolicy="no-referrer"
                  className="absolute right-0 bottom-0 h-20 w-20 sm:h-24 sm:w-24 translate-x-3 translate-y-3 rotate-12 rounded-xl object-cover opacity-55 shadow-xl transition-transform duration-300 group-hover:scale-105 group-hover:rotate-6"
                />
              )}
              <div
                className="pointer-events-none absolute inset-0 rounded-[inherit] ring-1 ring-inset ring-white/15"
                aria-hidden="true"
              />
              <span className="relative z-10 font-display text-base sm:text-lg font-semibold text-white">
                {cat.name}
              </span>
              <span className="relative z-10 text-xs text-white/75 line-clamp-1 pr-12">
                {TRACKS.filter((t) => trackMatchesCategory(t, cat.id)).length} tracks
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* Trending Songs */}
      <section className="space-y-4">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-xl sm:text-2xl font-semibold text-white">
              Trending Originals
            </h2>
            <p className="text-sm text-slate-400 mt-1">
              Original tracks ready to stream right now across Punjabi, Hindi, English, and Pop
            </p>
          </div>
          <button
            type="button"
            onClick={() => onPlayCollection(trendingTracks)}
            className="flex items-center gap-1.5 rounded-xl bg-white/[0.06] px-3.5 py-2 text-xs font-medium text-white hover:bg-white/[0.12] transition-colors whitespace-nowrap shrink-0"
          >
            <Play className="h-3.5 w-3.5 fill-current" />
            Play all
          </button>
        </div>

        <div className="rounded-2xl border border-white/[0.07] bg-[#0d0d15]/80 p-2 sm:p-3 space-y-0.5">
          {trendingTracks.map((track, idx) => (
            <TrackRow
              key={track.id}
              track={track}
              index={idx}
              isCurrent={currentTrack?.id === track.id}
              isPlaying={isPlaying}
              isFavorite={favoriteIds.includes(track.id)}
              onPlayToggle={(t) => onPlayTrack(t, trendingTracks)}
              onToggleFavorite={onToggleFavorite}
              onAddToPlaylist={onAddToPlaylist}
            />
          ))}
        </div>
      </section>

      {/* Popular Artists Catalog Showcase (distinct songs, honestly labeled) */}
      <section className="space-y-4">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-xl sm:text-2xl font-semibold text-white">
              Punjabi, Hindi & Global Icons
            </h2>
            <p className="text-sm text-slate-400 mt-1">
              Recognizable catalog entries indexed for search & playlists · Audio previews unavailable without licensing
            </p>
          </div>
          <button
            type="button"
            onClick={onGoExplore}
            className="text-xs sm:text-sm font-medium text-violet-300 hover:text-violet-200 whitespace-nowrap shrink-0 transition-colors"
          >
            Browse full catalog
          </button>
        </div>

        <div className="rounded-2xl border border-white/[0.07] bg-[#0d0d15]/80 p-2 sm:p-3 space-y-0.5">
          {featuredCatalogShowcase.slice(0, 8).map((track, idx) => (
            <TrackRow
              key={track.id}
              track={track}
              index={idx}
              isCurrent={currentTrack?.id === track.id}
              isPlaying={isPlaying}
              isFavorite={favoriteIds.includes(track.id)}
              onPlayToggle={(t) => onPlayTrack(t, featuredCatalogShowcase)}
              onToggleFavorite={onToggleFavorite}
              onAddToPlaylist={onAddToPlaylist}
            />
          ))}
        </div>
      </section>

      {/* Recently Played */}
      {recentTracks.length > 0 && (
        <section className="space-y-5">
          <div className="flex items-end justify-between gap-4">
            <div>
              <h2 className="font-display text-xl sm:text-2xl font-semibold text-white">
                Recently Played
              </h2>
              <p className="text-sm text-slate-400 mt-1">
                Pick right back up where you left off
              </p>
            </div>
            <button
              type="button"
              onClick={onGoRecent}
              className="text-xs sm:text-sm font-medium text-violet-300 hover:text-violet-200 whitespace-nowrap shrink-0"
            >
              See history
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
            {recentTracks.map(({ entry, track }) => {
              const isCurrent = currentTrack?.id === track.id;
              return (
                <button
                  key={`${track.id}-${entry.playedAt}`}
                  type="button"
                  onClick={() =>
                    onPlayTrack(
                      track,
                      recentTracks.map((x) => x.track)
                    )
                  }
                  className="group rounded-2xl bg-[#101019] p-3 text-left ring-1 ring-inset ring-white/[0.06] hover:bg-[#161624] transition-colors"
                >
                  <div className="relative mb-3">
                    <Artwork
                      artwork={track.artwork}
                      alt={track.title}
                      className="w-full aspect-square"
                      roundedClass="rounded-xl"
                      showMonogram={false}
                    />
                    <span
                      className={`absolute bottom-2.5 right-2.5 flex h-10 w-10 items-center justify-center rounded-full vybe-gradient-bg text-white shadow-lg transition-all duration-200 ${
                        isCurrent && isPlaying
                          ? 'opacity-100 translate-y-0'
                          : 'opacity-0 translate-y-1.5 group-hover:opacity-100 group-hover:translate-y-0'
                      }`}
                    >
                      {isCurrent && isPlaying ? (
                        <Pause className="h-4 w-4 fill-current" />
                      ) : (
                        <Play className="h-4 w-4 fill-current ml-0.5" />
                      )}
                    </span>
                  </div>
                  <p className="text-sm font-semibold text-white truncate">{track.title}</p>
                  <p className="text-xs text-slate-400 truncate mt-0.5">
                    {track.artist} · {formatRelativeTime(entry.playedAt)}
                  </p>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* Recommended Playlists */}
      <section className="space-y-5">
        <div>
          <h2 className="font-display text-xl sm:text-2xl font-semibold text-white">
            Recommended Playlists
          </h2>
          <p className="text-sm text-slate-400 mt-1">
            Handpicked sequences for focus, movement, and evening calm
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {RECOMMENDED_PLAYLISTS.map((pl) => (
            <div
              key={pl.id}
              className="group rounded-2xl bg-[#101019] p-4 ring-1 ring-inset ring-white/[0.06] hover:bg-[#161624] transition-colors flex flex-col"
            >
              <div className="relative mb-3.5">
                <button
                  type="button"
                  onClick={() => onOpenPlaylist(pl.id)}
                  className="block w-full text-left"
                  aria-label={`Open ${pl.name}`}
                >
                  <Artwork
                    artwork={pl.artwork}
                    alt={pl.name}
                    className="w-full aspect-square"
                    roundedClass="rounded-xl"
                    showMonogram={false}
                  />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const plTracks = pl.trackIds
                      .map((id) => TRACK_MAP[id])
                      .filter(Boolean);
                    onPlayCollection(plTracks);
                  }}
                  aria-label={`Play ${pl.name}`}
                  className="absolute bottom-3 right-3 flex h-11 w-11 items-center justify-center rounded-full vybe-gradient-bg text-white shadow-xl opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 focus-visible:opacity-100 focus-visible:translate-y-0 transition-all duration-200 hover:scale-105"
                >
                  <Play className="h-4 w-4 fill-current ml-0.5" />
                </button>
              </div>
              <button
                type="button"
                onClick={() => onOpenPlaylist(pl.id)}
                className="text-left"
              >
                <h3 className="font-display text-base font-semibold text-white truncate">
                  {pl.name}
                </h3>
                <p className="text-xs text-slate-400 line-clamp-2 mt-1 leading-relaxed">
                  {pl.description}
                </p>
              </button>
              <p className="text-xs text-slate-500 mt-auto pt-3 font-mono-tabular">
                {pl.trackIds.length} songs · {getTotalDuration(pl.trackIds)}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Popular Artists */}
      <section className="space-y-5">
        <div>
          <h2 className="font-display text-xl sm:text-2xl font-semibold text-white">
            Popular Artists
          </h2>
          <p className="text-sm text-slate-400 mt-1">
            Select an artist to explore their tracks
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-7 gap-3">
          {ARTISTS.slice(0, 14).map((artist) => (
            <button
              key={artist.id}
              type="button"
              onClick={() => onOpenArtist(artist.id)}
              className="group flex flex-col items-center rounded-2xl p-3 text-center hover:bg-white/[0.04] transition-colors"
            >
              <Artwork
                artwork={artist.artwork}
                alt={artist.name}
                className="w-18 h-18 sm:w-20 sm:h-20 shadow-lg transition-transform duration-200 group-hover:scale-105"
                roundedClass="rounded-full"
                showMonogram={true}
              />
              <p className="mt-3 text-sm font-medium text-white truncate w-full">
                {artist.name}
              </p>
              <p className="text-xs text-slate-500 truncate w-full mt-0.5">
                {artist.genre}
              </p>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                               EXPLORE VIEW                                 */
/* -------------------------------------------------------------------------- */

interface ExploreViewProps extends SharedPlaybackProps {
  selectedCategory: CategoryId | 'all';
  selectedArtistId: string | null;
  onSelectCategory: (cat: CategoryId | 'all') => void;
  onClearArtist: () => void;
}

export function ExploreView({
  selectedCategory,
  selectedArtistId,
  currentTrack,
  isPlaying,
  favoriteIds,
  onSelectCategory,
  onClearArtist,
  onPlayTrack,
  onPlayCollection,
  onToggleFavorite,
  onAddToPlaylist,
}: ExploreViewProps) {
  const [sortBy, setSortBy] = useState<'featured' | 'title' | 'artist' | 'duration'>('featured');
  const [playableOnly, setPlayableOnly] = useState(false);

  const activeArtist = selectedArtistId
    ? ARTISTS.find((a) => a.id === selectedArtistId) ?? null
    : null;

  const activeCategoryObj =
    selectedCategory !== 'all' ? CATEGORY_MAP[selectedCategory] : null;

  const filteredTracks = useMemo(() => {
    let list = [...TRACKS];
    if (activeArtist) {
      list = list.filter((t) => t.artistId === activeArtist.id);
    } else if (selectedCategory !== 'all') {
      list = list.filter((t) => trackMatchesCategory(t, selectedCategory));
    }

    if (playableOnly) {
      list = list.filter(isTrackPlayable);
    }

    if (sortBy === 'title') list.sort((a, b) => a.title.localeCompare(b.title));
    if (sortBy === 'artist') list.sort((a, b) => a.artist.localeCompare(b.artist));
    if (sortBy === 'duration') list.sort((a, b) => a.duration - b.duration);
    return list;
  }, [selectedCategory, activeArtist, sortBy, playableOnly]);

  const playableFilteredCount = useMemo(
    () => filteredTracks.filter(isTrackPlayable).length,
    [filteredTracks]
  );

  return (
    <div className="space-y-8 vybe-view-enter">
      {/* Header banner */}
      <div
        className="relative overflow-hidden rounded-3xl border border-white/[0.08] p-7 sm:p-9"
        style={{
          background: activeCategoryObj
            ? `linear-gradient(135deg, ${activeCategoryObj.gradientFrom}cc 0%, ${activeCategoryObj.gradientTo}99 55%, #0d0d16 100%)`
            : 'linear-gradient(135deg, #2e1065cc 0%, #1e3a8a88 55%, #0d0d16 100%)',
        }}
      >
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6">
          <div className="space-y-2 max-w-xl">
            <p className="text-xs font-medium text-white/75">
              {activeArtist
                ? `Artist · ${activeArtist.monthlyListeners}`
                : activeCategoryObj
                  ? `Category · ${filteredTracks.length} tracks`
                  : `Explore Catalog · ${TRACKS.length} tracks`}
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-white tracking-tight">
              {activeArtist
                ? activeArtist.name
                : activeCategoryObj
                  ? activeCategoryObj.name
                  : 'Explore Music'}
            </h1>
            <p className="text-sm text-white/80">
              {activeArtist
                ? `Featured ${activeArtist.genre} recordings by ${activeArtist.name}.`
                : activeCategoryObj
                  ? activeCategoryObj.subtitle
                  : 'Filter by mood, browse curated genres, and queue tracks straight into your player.'}
            </p>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            {activeArtist && (
              <button
                type="button"
                onClick={onClearArtist}
                className="flex h-10 items-center gap-1.5 rounded-xl bg-black/35 px-4 text-xs font-medium text-white ring-1 ring-inset ring-white/15 hover:bg-black/50"
              >
                <X className="h-3.5 w-3.5" />
                Clear Artist
              </button>
            )}
            <button
              type="button"
              onClick={() => onPlayCollection(filteredTracks)}
              disabled={playableFilteredCount === 0}
              title={
                playableFilteredCount === 0
                  ? 'No playable audio tracks in this view'
                  : `Play ${playableFilteredCount} playable tracks`
              }
              className="flex h-11 items-center gap-2 rounded-xl bg-white px-5 text-sm font-semibold text-[#07070b] hover:bg-slate-100 disabled:opacity-40 transition-colors"
            >
              <Play className="h-4 w-4 fill-current" />
              Play All
            </button>
            <button
              type="button"
              onClick={() => onPlayCollection(filteredTracks, true)}
              disabled={playableFilteredCount === 0}
              aria-label="Shuffle play"
              className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/12 text-white ring-1 ring-inset ring-white/15 hover:bg-white/20 disabled:opacity-40 transition-colors"
            >
              <Shuffle className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Category Filter Tabs + Sort */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
          <button
            type="button"
            onClick={() => {
              onClearArtist();
              onSelectCategory('all');
            }}
            className={`rounded-lg px-3.5 py-2 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
              !activeArtist && selectedCategory === 'all'
                ? 'vybe-gradient-bg text-white'
                : 'bg-white/[0.05] text-slate-300 hover:bg-white/[0.1] hover:text-white'
            }`}
          >
            All Genres
          </button>
          {CATEGORIES.map((cat) => {
            const active = !activeArtist && selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => {
                  onClearArtist();
                  onSelectCategory(cat.id);
                }}
                className={`rounded-lg px-3.5 py-2 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                  active
                    ? 'vybe-gradient-bg text-white'
                    : 'bg-white/[0.05] text-slate-300 hover:bg-white/[0.1] hover:text-white'
                }`}
              >
                {cat.name}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => setPlayableOnly((v) => !v)}
            aria-pressed={playableOnly}
            className={`h-9 rounded-lg px-3 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              playableOnly
                ? 'bg-violet-600/25 text-violet-200 ring-1 ring-inset ring-violet-400/40'
                : 'bg-white/[0.05] text-slate-300 hover:bg-white/[0.1] hover:text-white'
            }`}
          >
            Playable only
          </button>

          <label className="flex items-center gap-2 text-xs text-slate-400 shrink-0">
            <span>Sort</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
              className="h-9 rounded-lg bg-[#13131f] px-3 text-xs font-medium text-white ring-1 ring-inset ring-white/[0.1] focus:ring-violet-400"
            >
              <option value="featured">Featured</option>
              <option value="title">Title</option>
              <option value="artist">Artist</option>
              <option value="duration">Duration</option>
            </select>
          </label>
        </div>
      </div>

      {/* Results Tracklist */}
      <div className="rounded-2xl border border-white/[0.07] bg-[#0d0d15]/80 p-2 sm:p-3 space-y-0.5">
        {filteredTracks.length === 0 ? (
          <div className="py-16 text-center space-y-2">
            <Disc3 className="h-10 w-10 text-slate-600 mx-auto" />
            <p className="text-sm font-medium text-slate-300">No songs match this filter.</p>
          </div>
        ) : (
          filteredTracks.map((track, idx) => (
            <TrackRow
              key={track.id}
              track={track}
              index={idx}
              isCurrent={currentTrack?.id === track.id}
              isPlaying={isPlaying}
              isFavorite={favoriteIds.includes(track.id)}
              onPlayToggle={(t) => onPlayTrack(t, filteredTracks)}
              onToggleFavorite={onToggleFavorite}
              onAddToPlaylist={onAddToPlaylist}
            />
          ))
        )}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                                SEARCH VIEW                                 */
/* -------------------------------------------------------------------------- */

interface SearchViewProps extends SharedPlaybackProps {
  query: string;
  allPlaylists: Playlist[];
  onQueryChange: (q: string) => void;
  onOpenArtist: (artistId: string) => void;
  onOpenCategory: (catId: CategoryId) => void;
  onOpenPlaylist: (playlistId: string) => void;
}

const SEARCH_SUGGESTIONS = [
  'Sidhu Moose Wala',
  'Saiyaara',
  'Legends',
  'Arijit Singh',
  'AP Dhillon',
  'Punjabi',
  'Hindi',
  'Taylor Swift',
  'The Weeknd',
  'Lo-Fi',
];

export function SearchView({
  query,
  allPlaylists,
  currentTrack,
  isPlaying,
  favoriteIds,
  onQueryChange,
  onPlayTrack,
  onToggleFavorite,
  onAddToPlaylist,
  onOpenArtist,
  onOpenCategory,
  onOpenPlaylist,
}: SearchViewProps) {
  const q = query.trim().toLowerCase();

  const matchingTracks = useMemo(() => {
    if (!q) return [];
    return TRACKS.filter((t) => trackMatchesQuery(t, query));
  }, [q, query]);

  const matchingArtists = useMemo(() => {
    if (!q) return [];
    return ARTISTS.filter(
      (a) => a.name.toLowerCase().includes(q) || a.genre.toLowerCase().includes(q)
    );
  }, [q]);

  const matchingPlaylists = useMemo(() => {
    if (!q) return [];
    return allPlaylists.filter(
      (p) => p.name.toLowerCase().includes(q) || p.description.toLowerCase().includes(q)
    );
  }, [q, allPlaylists]);

  const hasResults =
    matchingTracks.length > 0 || matchingArtists.length > 0 || matchingPlaylists.length > 0;

  return (
    <div className="space-y-8 vybe-view-enter">
      {/* Dedicated search input */}
      <div className="space-y-4">
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">Search</h1>
        <div className="relative max-w-2xl">
          <Search
            className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400"
            aria-hidden="true"
          />
          <input
            type="search"
            autoFocus
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
            placeholder="Search by song title, artist, album, or category..."
            aria-label="Search by song title, artist, album, or category"
            className="h-13 w-full rounded-2xl bg-[#11111b] pl-12 pr-12 text-base text-white placeholder:text-slate-500 ring-1 ring-inset ring-white/[0.1] focus:ring-violet-400/60"
          />
          {query && (
            <button
              type="button"
              onClick={() => onQueryChange('')}
              aria-label="Clear search query"
              className="absolute right-3.5 top-1/2 -translate-y-1/2 flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-white/[0.06] hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Quick suggestions */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs text-slate-500 mr-1">Try searching:</span>
          {SEARCH_SUGGESTIONS.map((term) => (
            <button
              key={term}
              type="button"
              onClick={() => onQueryChange(term)}
              className="rounded-lg bg-white/[0.05] px-3 py-1.5 text-xs font-medium text-slate-300 hover:bg-white/[0.1] hover:text-white transition-colors"
            >
              {term}
            </button>
          ))}
        </div>
      </div>

      {/* Empty query browse state */}
      {!q && (
        <section className="space-y-4">
          <h2 className="font-display text-lg font-semibold text-white">Browse Categories</h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
            {CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => onOpenCategory(cat.id)}
                className="group relative overflow-hidden rounded-2xl p-5 text-left h-[108px] flex flex-col justify-between transition-transform hover:-translate-y-0.5"
                style={{
                  background: `linear-gradient(135deg, ${cat.gradientFrom} 0%, ${cat.gradientTo} 100%)`,
                }}
              >
                <span className="font-display text-lg font-semibold text-white">{cat.name}</span>
                <span className="text-xs text-white/75">
                  {TRACKS.filter((t) => trackMatchesCategory(t, cat.id)).length} songs
                </span>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* No results friendly state */}
      {q && !hasResults && (
        <div className="rounded-3xl border border-white/[0.07] bg-[#0e0e17] py-16 px-6 text-center space-y-4">
          <div className="flex h-14 w-14 mx-auto items-center justify-center rounded-2xl bg-white/[0.05] text-slate-400">
            <Search className="h-6 w-6" />
          </div>
          <div className="space-y-1.5">
            <h2 className="font-display text-xl font-semibold text-white">
              No matches for "{query}"
            </h2>
            <p className="text-sm text-slate-400 max-w-md mx-auto">
              Check your spelling or try searching for another song title, artist name, album, or
              genre like Pop, Lo-Fi, or Classical.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onQueryChange('')}
            className="inline-flex h-10 items-center rounded-xl bg-white/[0.08] px-5 text-sm font-medium text-white hover:bg-white/[0.14] transition-colors"
          >
            Clear Search
          </button>
        </div>
      )}

      {/* Matching Results */}
      {q && hasResults && (
        <div className="space-y-8">
          {matchingTracks.length > 0 && (
            <section className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-lg font-semibold text-white">
                  Songs <span className="text-sm font-normal text-slate-500">· {matchingTracks.length}</span>
                </h2>
              </div>
              <div className="rounded-2xl border border-white/[0.07] bg-[#0d0d15]/80 p-2 sm:p-3 space-y-0.5">
                {matchingTracks.map((track, idx) => (
                  <TrackRow
                    key={track.id}
                    track={track}
                    index={idx}
                    isCurrent={currentTrack?.id === track.id}
                    isPlaying={isPlaying}
                    isFavorite={favoriteIds.includes(track.id)}
                    onPlayToggle={(t) => onPlayTrack(t, matchingTracks)}
                    onToggleFavorite={onToggleFavorite}
                    onAddToPlaylist={onAddToPlaylist}
                  />
                ))}
              </div>
            </section>
          )}

          {matchingArtists.length > 0 && (
            <section className="space-y-3">
              <h2 className="font-display text-lg font-semibold text-white">Artists</h2>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
                {matchingArtists.map((artist) => (
                  <ArtistCard key={artist.id} artist={artist} onClick={() => onOpenArtist(artist.id)} />
                ))}
              </div>
            </section>
          )}

          {matchingPlaylists.length > 0 && (
            <section className="space-y-3">
              <h2 className="font-display text-lg font-semibold text-white">Playlists</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {matchingPlaylists.map((pl) => (
                  <button
                    key={pl.id}
                    type="button"
                    onClick={() => onOpenPlaylist(pl.id)}
                    className="flex items-center gap-3.5 rounded-2xl bg-[#101019] p-3 text-left ring-1 ring-inset ring-white/[0.06] hover:bg-[#161624] transition-colors"
                  >
                    <Artwork
                      artwork={pl.artwork}
                      alt={pl.name}
                      className="h-14 w-14"
                      roundedClass="rounded-xl"
                      showMonogram={false}
                    />
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-white truncate">{pl.name}</p>
                      <p className="text-xs text-slate-400 mt-0.5">
                        {pl.trackIds.length} songs
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
}

function ArtistCard({ artist, onClick }: { artist: Artist; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex items-center gap-3 rounded-2xl bg-[#101019] p-3 text-left ring-1 ring-inset ring-white/[0.06] hover:bg-[#161624] transition-colors"
    >
      <Artwork
        artwork={artist.artwork}
        alt={artist.name}
        className="h-12 w-12"
        roundedClass="rounded-full"
        showMonogram={true}
      />
      <div className="min-w-0">
        <p className="text-sm font-semibold text-white truncate">{artist.name}</p>
        <p className="text-xs text-slate-400 truncate">{artist.genre}</p>
      </div>
    </button>
  );
}

/* -------------------------------------------------------------------------- */
/*                               LIBRARY VIEW                                 */
/* -------------------------------------------------------------------------- */

interface LibraryViewProps extends SharedPlaybackProps {
  playlists: Playlist[];
  recentlyPlayed: RecentlyPlayedEntry[];
  onOpenPlaylist: (id: string) => void;
  onCreatePlaylist: () => void;
  onGoFavorites: () => void;
  onGoRecent: () => void;
}

export function LibraryView({
  playlists,
  favoriteIds,
  recentlyPlayed,
  currentTrack,
  isPlaying,
  onPlayTrack,
  onPlayCollection,
  onToggleFavorite,
  onAddToPlaylist,
  onOpenPlaylist,
  onCreatePlaylist,
  onGoFavorites,
  onGoRecent,
}: LibraryViewProps) {
  const [tab, setTab] = useState<'playlists' | 'favorites' | 'recent'>('playlists');
  const favoriteTracks = useMemo(
    () => favoriteIds.map((id) => TRACK_MAP[id]).filter(Boolean),
    [favoriteIds]
  );
  const recentTracks = useMemo(
    () =>
      recentlyPlayed
        .map((r) => TRACK_MAP[r.trackId])
        .filter((t): t is Track => Boolean(t)),
    [recentlyPlayed]
  );

  return (
    <div className="space-y-8 vybe-view-enter">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold text-white">My Library</h1>
          <p className="text-sm text-slate-400 mt-1">
            <span className="font-mono-tabular">{playlists.length}</span> playlists ·{' '}
            <span className="font-mono-tabular">{favoriteTracks.length}</span> favorites ·{' '}
            <span className="font-mono-tabular">{recentTracks.length}</span> recently played
          </p>
        </div>

        <button
          type="button"
          onClick={onCreatePlaylist}
          className="flex h-10 items-center gap-2 rounded-xl vybe-gradient-bg px-4 text-sm font-semibold text-white hover:brightness-110 transition-all self-start sm:self-auto"
        >
          <Plus className="h-4 w-4" />
          Create Playlist
        </button>
      </div>

      {/* Quick shortcut cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <button
          type="button"
          onClick={onGoFavorites}
          className="group flex items-center justify-between rounded-2xl p-6 text-left bg-gradient-to-br from-violet-700/40 via-indigo-800/30 to-[#11111b] ring-1 ring-inset ring-violet-400/20 hover:ring-violet-400/40 transition-all"
        >
          <div className="space-y-1">
            <p className="font-display text-xl font-semibold text-white">Favorites</p>
            <p className="text-sm text-violet-200/75 font-mono-tabular">
              {favoriteTracks.length} saved songs
            </p>
          </div>
          <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/10 text-violet-200 group-hover:scale-105 transition-transform">
            <Heart className="h-6 w-6 fill-current" />
          </span>
        </button>

        <button
          type="button"
          onClick={onGoRecent}
          className="group flex items-center justify-between rounded-2xl p-6 text-left bg-gradient-to-br from-blue-700/35 via-slate-800/40 to-[#11111b] ring-1 ring-inset ring-blue-400/20 hover:ring-blue-400/40 transition-all"
        >
          <div className="space-y-1">
            <p className="font-display text-xl font-semibold text-white">Recently Played</p>
            <p className="text-sm text-blue-200/75 font-mono-tabular">
              {recentTracks.length} tracked sessions
            </p>
          </div>
          <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/10 text-blue-200 group-hover:scale-105 transition-transform">
            <Clock className="h-6 w-6" />
          </span>
        </button>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-1 p-1 rounded-xl bg-white/[0.04] w-fit">
        {([
          ['playlists', 'Playlists'],
          ['favorites', 'Favorites'],
          ['recent', 'Recently Played'],
        ] as const).map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => setTab(key)}
            className={`rounded-lg px-4 py-2 text-xs font-medium transition-colors ${
              tab === key ? 'bg-white/[0.12] text-white' : 'text-slate-400 hover:text-white'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === 'playlists' && (
        <PlaylistGrid
          playlists={playlists}
          onOpenPlaylist={onOpenPlaylist}
          onPlayPlaylist={(pl) =>
            onPlayCollection(pl.trackIds.map((id) => TRACK_MAP[id]).filter(Boolean))
          }
          onCreatePlaylist={onCreatePlaylist}
        />
      )}

      {tab === 'favorites' &&
        (favoriteTracks.length === 0 ? (
          <EmptyState
            icon={Heart}
            title="No favorite songs yet"
            description="Tap the heart icon next to any track to save it here for quick replay."
          />
        ) : (
          <div className="rounded-2xl border border-white/[0.07] bg-[#0d0d15]/80 p-2 sm:p-3 space-y-0.5">
            {favoriteTracks.map((t, idx) => (
              <TrackRow
                key={t.id}
                track={t}
                index={idx}
                isCurrent={currentTrack?.id === t.id}
                isPlaying={isPlaying}
                isFavorite={true}
                onPlayToggle={(tr) => onPlayTrack(tr, favoriteTracks)}
                onToggleFavorite={onToggleFavorite}
                onAddToPlaylist={onAddToPlaylist}
              />
            ))}
          </div>
        ))}

      {tab === 'recent' &&
        (recentTracks.length === 0 ? (
          <EmptyState
            icon={Clock}
            title="No listening history yet"
            description="Songs you play will automatically appear here."
          />
        ) : (
          <div className="rounded-2xl border border-white/[0.07] bg-[#0d0d15]/80 p-2 sm:p-3 space-y-0.5">
            {recentTracks.map((t, idx) => (
              <TrackRow
                key={`${t.id}-${idx}`}
                track={t}
                index={idx}
                isCurrent={currentTrack?.id === t.id}
                isPlaying={isPlaying}
                isFavorite={favoriteIds.includes(t.id)}
                onPlayToggle={(tr) => onPlayTrack(tr, recentTracks)}
                onToggleFavorite={onToggleFavorite}
                onAddToPlaylist={onAddToPlaylist}
              />
            ))}
          </div>
        ))}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                              PLAYLISTS VIEW                                */
/* -------------------------------------------------------------------------- */

function PlaylistGrid({
  playlists,
  onOpenPlaylist,
  onPlayPlaylist,
  onCreatePlaylist,
}: {
  playlists: Playlist[];
  onOpenPlaylist: (id: string) => void;
  onPlayPlaylist: (pl: Playlist) => void;
  onCreatePlaylist: () => void;
}) {
  if (playlists.length === 0) {
    return (
      <EmptyState
        icon={ListMusic}
        title="No custom playlists yet"
        description="Build your first personal mix and add songs from any genre or mood."
        actionLabel="Create Playlist"
        onAction={onCreatePlaylist}
      />
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {playlists.map((pl) => (
        <div
          key={pl.id}
          className="group rounded-2xl bg-[#101019] p-4 ring-1 ring-inset ring-white/[0.06] hover:bg-[#161624] transition-colors flex flex-col"
        >
          <div className="relative mb-3.5">
            <button
              type="button"
              onClick={() => onOpenPlaylist(pl.id)}
              className="block w-full text-left"
              aria-label={`Open ${pl.name}`}
            >
              <Artwork
                artwork={pl.artwork}
                alt={pl.name}
                className="w-full aspect-square"
                roundedClass="rounded-xl"
                showMonogram={true}
              />
            </button>
            {pl.trackIds.length > 0 && (
              <button
                type="button"
                onClick={() => onPlayPlaylist(pl)}
                aria-label={`Play ${pl.name}`}
                className="absolute bottom-3 right-3 flex h-11 w-11 items-center justify-center rounded-full vybe-gradient-bg text-white shadow-xl opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-200 hover:scale-105"
              >
                <Play className="h-4 w-4 fill-current ml-0.5" />
              </button>
            )}
          </div>
          <button type="button" onClick={() => onOpenPlaylist(pl.id)} className="text-left">
            <h3 className="font-display text-base font-semibold text-white truncate">{pl.name}</h3>
            <p className="text-xs text-slate-400 line-clamp-2 mt-1">
              {pl.description || 'Custom collection'}
            </p>
          </button>
          <p className="text-xs text-slate-500 mt-auto pt-3 font-mono-tabular">
            {pl.trackIds.length} {pl.trackIds.length === 1 ? 'song' : 'songs'} ·{' '}
            {getTotalDuration(pl.trackIds)}
          </p>
        </div>
      ))}
    </div>
  );
}

export function PlaylistsView({
  playlists,
  onOpenPlaylist,
  onPlayCollection,
  onCreatePlaylist,
}: {
  playlists: Playlist[];
  onOpenPlaylist: (id: string) => void;
  onPlayCollection: (tracks: Track[]) => void;
  onCreatePlaylist: () => void;
}) {
  return (
    <div className="space-y-8 vybe-view-enter">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold text-white">My Playlists</h1>
          <p className="text-sm text-slate-400 mt-1">
            Saved automatically in your browser storage
          </p>
        </div>
        <button
          type="button"
          onClick={onCreatePlaylist}
          className="flex h-10 items-center gap-2 rounded-xl vybe-gradient-bg px-4 text-sm font-semibold text-white hover:brightness-110 transition-all self-start sm:self-auto"
        >
          <Plus className="h-4 w-4" />
          New Playlist
        </button>
      </div>

      <PlaylistGrid
        playlists={playlists}
        onOpenPlaylist={onOpenPlaylist}
        onPlayPlaylist={(pl) =>
          onPlayCollection(pl.trackIds.map((id) => TRACK_MAP[id]).filter(Boolean))
        }
        onCreatePlaylist={onCreatePlaylist}
      />
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                           PLAYLIST DETAIL VIEW                             */
/* -------------------------------------------------------------------------- */

interface PlaylistDetailViewProps extends SharedPlaybackProps {
  playlist: Playlist;
  onRemoveTrack: (playlistId: string, trackId: string) => void;
  onAddTrack: (playlistId: string, trackId: string) => void;
  onRenamePlaylist: (playlist: Playlist) => void;
  onDeletePlaylist: (playlist: Playlist) => void;
}

export function PlaylistDetailView({
  playlist,
  currentTrack,
  isPlaying,
  favoriteIds,
  onPlayTrack,
  onPlayCollection,
  onToggleFavorite,
  onAddToPlaylist,
  onRemoveTrack,
  onAddTrack,
  onRenamePlaylist,
  onDeletePlaylist,
}: PlaylistDetailViewProps) {
  const [showAddSongs, setShowAddSongs] = useState(playlist.trackIds.length === 0);
  const [pickerQuery, setPickerQuery] = useState('');

  const playlistTracks = useMemo(
    () => playlist.trackIds.map((id) => TRACK_MAP[id]).filter(Boolean),
    [playlist.trackIds]
  );

  const availableTracks = useMemo(() => {
    return TRACKS.filter((t) => {
      if (playlist.trackIds.includes(t.id)) return false;
      if (!pickerQuery.trim()) return true;
      return trackMatchesQuery(t, pickerQuery);
    });
  }, [playlist.trackIds, pickerQuery]);

  return (
    <div className="space-y-8 vybe-view-enter">
      {/* Playlist Header */}
      <div className="flex flex-col sm:flex-row sm:items-end gap-6 rounded-3xl border border-white/[0.08] bg-gradient-to-br from-[#191429] via-[#11111c] to-[#0c0c14] p-6 sm:p-8">
        <Artwork
          artwork={playlist.artwork}
          alt={playlist.name}
          className="h-36 w-36 sm:h-44 sm:w-44 shadow-2xl"
          roundedClass="rounded-2xl"
          showMonogram={!playlist.artwork.image}
        />
        <div className="space-y-3 min-w-0 flex-1">
          <p className="text-xs font-medium text-violet-300">
            {playlist.isSystem ? 'Curated Playlist' : 'Custom Playlist'}
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-white tracking-tight">
            {playlist.name}
          </h1>
          {playlist.description && (
            <p className="text-sm text-slate-300 max-w-xl">{playlist.description}</p>
          )}
          <p className="text-xs text-slate-400 font-mono-tabular">
            {playlistTracks.length} {playlistTracks.length === 1 ? 'song' : 'songs'} ·{' '}
            {getTotalDuration(playlist.trackIds)}
          </p>

          <div className="flex flex-wrap items-center gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => onPlayCollection(playlistTracks)}
              disabled={playlistTracks.length === 0}
              className="flex h-11 items-center gap-2 rounded-xl vybe-gradient-bg px-5 text-sm font-semibold text-white hover:brightness-110 disabled:opacity-40 transition-all"
            >
              <Play className="h-4 w-4 fill-current" />
              Play All
            </button>
            <button
              type="button"
              onClick={() => onPlayCollection(playlistTracks, true)}
              disabled={playlistTracks.length === 0}
              className="flex h-11 items-center gap-2 rounded-xl bg-white/[0.08] px-4 text-sm font-medium text-white hover:bg-white/[0.14] disabled:opacity-40 transition-colors"
            >
              <Shuffle className="h-4 w-4" />
              Shuffle
            </button>

            {!playlist.isSystem && (
              <>
                <button
                  type="button"
                  onClick={() => setShowAddSongs((v) => !v)}
                  className="flex h-11 items-center gap-1.5 rounded-xl bg-white/[0.06] px-4 text-sm font-medium text-slate-200 hover:bg-white/[0.12] hover:text-white transition-colors"
                >
                  <Plus className="h-4 w-4" />
                  {showAddSongs ? 'Hide Picker' : 'Add Songs'}
                </button>
                <button
                  type="button"
                  onClick={() => onRenamePlaylist(playlist)}
                  aria-label="Edit playlist"
                  className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/[0.05] text-slate-300 hover:bg-white/[0.1] hover:text-white transition-colors"
                  title="Edit playlist"
                >
                  <Pencil className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onDeletePlaylist(playlist)}
                  aria-label="Delete playlist"
                  className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/[0.05] text-slate-300 hover:bg-rose-500/15 hover:text-rose-400 transition-colors"
                  title="Delete playlist"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Playlist tracks */}
      {playlistTracks.length === 0 ? (
        <EmptyState
          icon={ListMusic}
          title="This playlist is empty"
          description="Pick songs from the catalog below to build your vibe."
        />
      ) : (
        <div className="rounded-2xl border border-white/[0.07] bg-[#0d0d15]/80 p-2 sm:p-3 space-y-0.5">
          {playlistTracks.map((track, idx) => (
            <TrackRow
              key={track.id}
              track={track}
              index={idx}
              isCurrent={currentTrack?.id === track.id}
              isPlaying={isPlaying}
              isFavorite={favoriteIds.includes(track.id)}
              onPlayToggle={(t) => onPlayTrack(t, playlistTracks)}
              onToggleFavorite={onToggleFavorite}
              onAddToPlaylist={onAddToPlaylist}
              onRemoveFromPlaylist={
                !playlist.isSystem ? (tid) => onRemoveTrack(playlist.id, tid) : undefined
              }
            />
          ))}
        </div>
      )}

      {/* Inline Add Songs picker for user playlists */}
      {!playlist.isSystem && showAddSongs && (
        <section className="space-y-4 pt-2">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <h2 className="font-display text-lg font-semibold text-white">
              Add Songs to {playlist.name}
            </h2>
            <div className="relative w-full sm:w-64">
              <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input
                type="search"
                value={pickerQuery}
                onChange={(e) => setPickerQuery(e.target.value)}
                placeholder="Filter songs..."
                aria-label="Filter songs to add"
                className="h-9 w-full rounded-lg bg-white/[0.05] pl-9 pr-3 text-xs text-white placeholder:text-slate-500 ring-1 ring-inset ring-white/[0.1]"
              />
            </div>
          </div>

          <div className="rounded-2xl border border-white/[0.07] bg-[#0d0d15]/70 p-2 sm:p-3 divide-y divide-white/[0.05]">
            {availableTracks.length === 0 ? (
              <p className="py-8 text-center text-sm text-slate-500">
                All matching songs are already in this playlist.
              </p>
            ) : (
              availableTracks.map((track) => (
                <div
                  key={track.id}
                  className="flex items-center justify-between gap-3 py-2.5 px-2 hover:bg-white/[0.03] rounded-lg transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <Artwork
                      artwork={track.artwork}
                      alt={track.title}
                      className="h-10 w-10"
                      roundedClass="rounded-lg"
                      showMonogram={false}
                    />
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-slate-100 truncate">{track.title}</p>
                      <p className="text-xs text-slate-400 truncate">
                        {track.artist} · {CATEGORY_MAP[track.category]?.name}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onAddTrack(playlist.id, track.id)}
                    className="flex h-8 items-center gap-1 rounded-lg bg-white/[0.07] px-3 text-xs font-medium text-white hover:bg-violet-600/80 transition-colors shrink-0"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Add
                  </button>
                </div>
              ))
            )}
          </div>
        </section>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                              FAVORITES VIEW                                */
/* -------------------------------------------------------------------------- */

interface FavoritesViewProps extends SharedPlaybackProps {
  onGoExplore: () => void;
}

export function FavoritesView({
  favoriteIds,
  currentTrack,
  isPlaying,
  onPlayTrack,
  onPlayCollection,
  onToggleFavorite,
  onAddToPlaylist,
  onGoExplore,
}: FavoritesViewProps) {
  const favoriteTracks = useMemo(
    () => favoriteIds.map((id) => TRACK_MAP[id]).filter(Boolean),
    [favoriteIds]
  );

  return (
    <div className="space-y-8 vybe-view-enter">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 rounded-3xl border border-white/[0.08] bg-gradient-to-br from-violet-900/45 via-indigo-950/50 to-[#0c0c14] p-7 sm:p-9">
        <div className="space-y-2">
          <p className="text-xs font-medium text-violet-300">Saved Collection</p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-white">Favorites</h1>
          <p className="text-sm text-slate-300 font-mono-tabular">
            {favoriteTracks.length} {favoriteTracks.length === 1 ? 'song' : 'songs'} ·{' '}
            {getTotalDuration(favoriteIds)}
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => onPlayCollection(favoriteTracks)}
            disabled={favoriteTracks.length === 0}
            className="flex h-11 items-center gap-2 rounded-xl vybe-gradient-bg px-5 text-sm font-semibold text-white hover:brightness-110 disabled:opacity-40 transition-all"
          >
            <Play className="h-4 w-4 fill-current" />
            Play All
          </button>
          <button
            type="button"
            onClick={() => onPlayCollection(favoriteTracks, true)}
            disabled={favoriteTracks.length === 0}
            aria-label="Shuffle favorites"
            className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/10 text-white hover:bg-white/15 disabled:opacity-40 transition-colors"
          >
            <Shuffle className="h-4 w-4" />
          </button>
        </div>
      </div>

      {favoriteTracks.length === 0 ? (
        <EmptyState
          icon={Heart}
          title="Your favorites list is empty"
          description="Like any song while browsing or listening, and it will stay saved here even after you refresh."
          actionLabel="Explore Songs"
          onAction={onGoExplore}
        />
      ) : (
        <div className="rounded-2xl border border-white/[0.07] bg-[#0d0d15]/80 p-2 sm:p-3 space-y-0.5">
          {favoriteTracks.map((track, idx) => (
            <TrackRow
              key={track.id}
              track={track}
              index={idx}
              isCurrent={currentTrack?.id === track.id}
              isPlaying={isPlaying}
              isFavorite={true}
              onPlayToggle={(t) => onPlayTrack(t, favoriteTracks)}
              onToggleFavorite={onToggleFavorite}
              onAddToPlaylist={onAddToPlaylist}
            />
          ))}
        </div>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                           RECENTLY PLAYED VIEW                             */
/* -------------------------------------------------------------------------- */

interface RecentlyPlayedViewProps extends SharedPlaybackProps {
  recentlyPlayed: RecentlyPlayedEntry[];
  onClearHistory: () => void;
  onGoExplore: () => void;
}

export function RecentlyPlayedView({
  recentlyPlayed,
  currentTrack,
  isPlaying,
  favoriteIds,
  onPlayTrack,
  onPlayCollection,
  onToggleFavorite,
  onAddToPlaylist,
  onClearHistory,
  onGoExplore,
}: RecentlyPlayedViewProps) {
  const entries = useMemo(
    () =>
      recentlyPlayed
        .map((r) => ({ entry: r, track: TRACK_MAP[r.trackId] }))
        .filter((x): x is { entry: RecentlyPlayedEntry; track: Track } => Boolean(x.track)),
    [recentlyPlayed]
  );

  const trackList = useMemo(() => entries.map((e) => e.track), [entries]);

  return (
    <div className="space-y-8 vybe-view-enter">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold text-white">Recently Played</h1>
          <p className="text-sm text-slate-400 mt-1">
            Automatically updated whenever you play a song
          </p>
        </div>

        {entries.length > 0 && (
          <div className="flex items-center gap-2.5 self-start sm:self-auto">
            <button
              type="button"
              onClick={() => onPlayCollection(trackList)}
              className="flex h-10 items-center gap-2 rounded-xl vybe-gradient-bg px-4 text-sm font-semibold text-white hover:brightness-110 transition-all"
            >
              <Play className="h-4 w-4 fill-current" />
              Play All
            </button>
            <button
              type="button"
              onClick={onClearHistory}
              className="flex h-10 items-center gap-1.5 rounded-xl bg-white/[0.06] px-4 text-xs font-medium text-slate-300 hover:bg-rose-500/15 hover:text-rose-300 transition-colors"
            >
              Clear History
            </button>
          </div>
        )}
      </div>

      {entries.length === 0 ? (
        <EmptyState
          icon={Clock}
          title="No songs played yet"
          description="Hit play on any track and we will keep track of your recent listening history here."
          actionLabel="Browse Music"
          onAction={onGoExplore}
        />
      ) : (
        <div className="rounded-2xl border border-white/[0.07] bg-[#0d0d15]/80 p-2 sm:p-3 space-y-0.5">
          {entries.map(({ entry, track }, idx) => (
            <TrackRow
              key={`${track.id}-${entry.playedAt}`}
              track={track}
              index={idx}
              isCurrent={currentTrack?.id === track.id}
              isPlaying={isPlaying}
              isFavorite={favoriteIds.includes(track.id)}
              secondaryMeta={formatRelativeTime(entry.playedAt)}
              onPlayToggle={(t) => onPlayTrack(t, trackList)}
              onToggleFavorite={onToggleFavorite}
              onAddToPlaylist={onAddToPlaylist}
            />
          ))}
        </div>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                                EMPTY STATE                                 */
/* -------------------------------------------------------------------------- */

function EmptyState({
  icon: Icon,
  title,
  description,
  actionLabel,
  onAction,
}: {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  return (
    <div className="rounded-3xl border border-white/[0.07] bg-[#0e0e17] py-16 px-6 text-center space-y-4">
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-white/[0.05] text-violet-300">
        <Icon className="h-6 w-6" />
      </div>
      <div className="space-y-1.5">
        <h2 className="font-display text-lg font-semibold text-white">{title}</h2>
        <p className="text-sm text-slate-400 max-w-sm mx-auto leading-relaxed">{description}</p>
      </div>
      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="inline-flex h-10 items-center gap-2 rounded-xl vybe-gradient-bg px-5 text-sm font-semibold text-white hover:brightness-110 transition-all"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}
