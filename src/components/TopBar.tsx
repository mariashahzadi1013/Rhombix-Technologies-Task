import { ChevronLeft, Menu, Plus, Search, X } from 'lucide-react';
import { RefObject } from 'react';
import { NavView } from '../types/music';

interface TopBarProps {
  activeView: NavView;
  pageTitle: string;
  searchQuery: string;
  searchInputRef: RefObject<HTMLInputElement | null>;
  onSearchChange: (q: string) => void;
  onFocusSearch: () => void;
  onOpenMobileMenu: () => void;
  onOpenCreatePlaylist: () => void;
  onBack?: () => void;
}

export function TopBar({
  activeView,
  pageTitle,
  searchQuery,
  searchInputRef,
  onSearchChange,
  onFocusSearch,
  onOpenMobileMenu,
  onOpenCreatePlaylist,
  onBack,
}: TopBarProps) {
  return (
    <header className="sticky top-0 z-20 flex h-[68px] shrink-0 items-center justify-between gap-4 border-b border-white/[0.06] vybe-glass px-4 sm:px-6 lg:px-8">
      {/* Zone 1: Menu toggle & View title */}
      <div className="flex items-center gap-3 min-w-0 shrink-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          className="flex lg:hidden h-10 w-10 items-center justify-center rounded-xl text-slate-300 hover:bg-white/[0.06] hover:text-white transition-colors"
          aria-label="Open navigation menu"
        >
          <Menu className="h-5 w-5" />
        </button>

        {activeView === 'playlist-detail' && onBack && (
          <button
            type="button"
            onClick={onBack}
            className="flex h-9 w-9 items-center justify-center rounded-xl text-slate-300 hover:bg-white/[0.06] hover:text-white transition-colors"
            aria-label="Back to playlists"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
        )}

        <span className="font-display text-base sm:text-lg font-semibold text-white whitespace-nowrap truncate max-w-[160px] sm:max-w-[240px]">
          {pageTitle}
        </span>
      </div>

      {/* Zone 2: Live global search */}
      <div className="hidden sm:flex flex-1 max-w-md items-center">
        <div className="relative w-full">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400"
            aria-hidden="true"
          />
          <input
            ref={searchInputRef}
            type="search"
            value={searchQuery}
            onFocus={onFocusSearch}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search songs, artists, albums, or moods"
            aria-label="Search songs, artists, albums, or moods"
            className="h-10 w-full rounded-xl bg-white/[0.05] pl-10 pr-9 text-sm text-white placeholder:text-slate-500 ring-1 ring-inset ring-white/[0.08] transition-colors focus:bg-white/[0.08] focus:ring-violet-400/50"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 flex h-6 w-6 items-center justify-center rounded-md text-slate-400 hover:text-white"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Zone 3: Single primary action */}
      <div className="flex items-center gap-2 shrink-0">
        <button
          type="button"
          onClick={onFocusSearch}
          className="flex sm:hidden h-10 w-10 items-center justify-center rounded-xl text-slate-300 hover:bg-white/[0.06] hover:text-white transition-colors"
          aria-label="Search music"
        >
          <Search className="h-5 w-5" />
        </button>

        <button
          type="button"
          onClick={onOpenCreatePlaylist}
          className="flex h-10 items-center gap-2 rounded-xl vybe-gradient-bg px-3.5 sm:px-4 text-xs sm:text-sm font-semibold text-white shadow-lg shadow-violet-950/40 hover:brightness-110 active:scale-[0.98] transition-all whitespace-nowrap shrink-0"
        >
          <Plus className="h-4 w-4 shrink-0" />
          <span className="hidden sm:inline">New Playlist</span>
        </button>
      </div>
    </header>
  );
}
