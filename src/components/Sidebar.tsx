import {
  Clock,
  Compass,
  Heart,
  Home,
  Library,
  ListMusic,
  PanelLeftClose,
  PanelLeftOpen,
  Plus,
  Search,
  X,
} from 'lucide-react';
import { NavView, Playlist } from '../types/music';

interface SidebarProps {
  activeView: NavView;
  activePlaylistId: string | null;
  collapsed: boolean;
  mobileOpen: boolean;
  playlists: Playlist[];
  favoritesCount: number;
  recentCount: number;
  onSelectView: (view: NavView) => void;
  onOpenPlaylist: (id: string) => void;
  onToggleCollapse: () => void;
  onCloseMobile: () => void;
  onOpenCreatePlaylist: () => void;
}

const NAV_ITEMS: { id: NavView; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'explore', label: 'Explore', icon: Compass },
  { id: 'search', label: 'Search', icon: Search },
  { id: 'library', label: 'My Library', icon: Library },
  { id: 'playlists', label: 'My Playlists', icon: ListMusic },
  { id: 'favorites', label: 'Favorites', icon: Heart },
  { id: 'recent', label: 'Recently Played', icon: Clock },
];

export function VybeLogo({ compact = false }: { compact?: boolean }) {
  return (
    <div className="flex items-center gap-2.5 min-w-0">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl vybe-gradient-bg shadow-lg shadow-violet-950/50">
        <svg viewBox="0 0 24 24" className="h-5 w-5 text-white" fill="none" aria-hidden="true">
          <path
            d="M4 13v-2m4 5V8m4 9V7m4 7v-4m4 3v-2"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
        </svg>
      </div>
      {!compact && (
        <span className="font-display text-lg font-bold tracking-tight text-white whitespace-nowrap shrink-0">
          VYBE <span className="vybe-gradient-text">MUSIC</span>
        </span>
      )}
    </div>
  );
}

export function Sidebar({
  activeView,
  activePlaylistId,
  collapsed,
  mobileOpen,
  playlists,
  favoritesCount,
  recentCount,
  onSelectView,
  onOpenPlaylist,
  onToggleCollapse,
  onCloseMobile,
  onOpenCreatePlaylist,
}: SidebarProps) {
  const renderContent = (isCompact: boolean, isMobile: boolean) => (
    <div className="flex h-full flex-col bg-[#0a0a11] border-r border-white/[0.07]">
      {/* Brand header */}
      <div
        className={`flex h-[68px] shrink-0 items-center border-b border-white/[0.06] ${
          isCompact ? 'justify-center px-3' : 'justify-between px-5'
        }`}
      >
        <button
          type="button"
          onClick={() => {
            onSelectView('home');
            if (isMobile) onCloseMobile();
          }}
          className="flex items-center rounded-lg focus-visible:ring-2 focus-visible:ring-violet-500"
          aria-label="Go to VYBE MUSIC Home"
        >
          <VybeLogo compact={isCompact} />
        </button>

        {isMobile ? (
          <button
            type="button"
            onClick={onCloseMobile}
            className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 hover:bg-white/5 hover:text-white transition-colors"
            aria-label="Close navigation menu"
          >
            <X className="h-5 w-5" />
          </button>
        ) : (
          !isCompact && (
            <button
              type="button"
              onClick={onToggleCollapse}
              className="hidden lg:flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-white/5 hover:text-white transition-colors"
              aria-label="Collapse sidebar"
              title="Collapse sidebar"
            >
              <PanelLeftClose className="h-4 w-4" />
            </button>
          )
        )}
      </div>

      {/* Expand button when collapsed */}
      {isCompact && !isMobile && (
        <div className="flex justify-center pt-3">
          <button
            type="button"
            onClick={onToggleCollapse}
            className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 hover:bg-white/5 hover:text-white transition-colors"
            aria-label="Expand sidebar"
            title="Expand sidebar"
          >
            <PanelLeftOpen className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Navigation items */}
      <nav aria-label="Primary navigation" className="flex-1 overflow-y-auto vybe-scroll px-3 py-4">
        <div className="space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive =
              activeView === item.id ||
              (item.id === 'playlists' && activeView === 'playlist-detail');
            const metaCount =
              item.id === 'favorites' && favoritesCount > 0
                ? favoritesCount
                : item.id === 'recent' && recentCount > 0
                  ? recentCount
                  : null;

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onSelectView(item.id);
                  if (isMobile) onCloseMobile();
                }}
                title={isCompact ? item.label : undefined}
                aria-current={isActive ? 'page' : undefined}
                className={`group flex w-full items-center rounded-xl transition-colors duration-150 ${
                  isCompact ? 'justify-center h-11 w-11 mx-auto' : 'gap-3 px-3 py-2.5'
                } ${
                  isActive
                    ? 'bg-gradient-to-r from-violet-600/22 to-blue-600/14 text-white ring-1 ring-inset ring-violet-400/25'
                    : 'text-slate-400 hover:bg-white/[0.05] hover:text-slate-100'
                }`}
              >
                <Icon
                  className={`h-[18px] w-[18px] shrink-0 transition-colors ${
                    isActive ? 'text-violet-300' : 'text-slate-400 group-hover:text-slate-200'
                  }`}
                />
                {!isCompact && (
                  <>
                    <span className="flex-1 text-left text-sm font-medium whitespace-nowrap truncate">
                      {item.label}
                    </span>
                    {metaCount !== null && (
                      <span className="font-mono-tabular text-xs text-slate-500">
                        {metaCount}
                      </span>
                    )}
                  </>
                )}
              </button>
            );
          })}
        </div>

        {/* User Playlists section */}
        <div className="mt-6 pt-5 border-t border-white/[0.06]">
          {isCompact ? (
            <div className="flex justify-center">
              <button
                type="button"
                onClick={onOpenCreatePlaylist}
                title="Create new playlist"
                aria-label="Create new playlist"
                className="flex h-10 w-10 items-center justify-center rounded-xl text-slate-400 hover:bg-white/[0.06] hover:text-white transition-colors"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <>
              <div className="flex items-center justify-between px-3 mb-2">
                <span className="text-xs font-medium text-slate-400">Your Playlists</span>
                <button
                  type="button"
                  onClick={() => {
                    onOpenCreatePlaylist();
                    if (isMobile) onCloseMobile();
                  }}
                  aria-label="Create new playlist"
                  className="flex h-6 w-6 items-center justify-center rounded-md text-slate-400 hover:bg-white/10 hover:text-white transition-colors"
                  title="New playlist"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>

              {playlists.length === 0 ? (
                <button
                  type="button"
                  onClick={() => {
                    onOpenCreatePlaylist();
                    if (isMobile) onCloseMobile();
                  }}
                  className="w-full rounded-xl px-3 py-2.5 text-left text-xs text-slate-500 hover:bg-white/[0.04] hover:text-slate-300 transition-colors"
                >
                  Create your first playlist
                </button>
              ) : (
                <div className="space-y-0.5">
                  {playlists.map((pl) => {
                    const isPlActive =
                      activeView === 'playlist-detail' && activePlaylistId === pl.id;
                    return (
                      <button
                        key={pl.id}
                        type="button"
                        onClick={() => {
                          onOpenPlaylist(pl.id);
                          if (isMobile) onCloseMobile();
                        }}
                        className={`flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2 text-left text-sm transition-colors ${
                          isPlActive
                            ? 'bg-white/[0.08] text-white font-medium'
                            : 'text-slate-400 hover:bg-white/[0.04] hover:text-slate-100'
                        }`}
                      >
                        <span className="truncate">{pl.name}</span>
                        <span className="font-mono-tabular text-xs text-slate-500 shrink-0">
                          {pl.trackIds.length}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </>
          )}
        </div>
      </nav>
    </div>
  );

  return (
    <>
      {/* Desktop collapsible sidebar */}
      <aside
        className={`hidden lg:block shrink-0 h-full transition-[width] duration-200 ease-out ${
          collapsed ? 'w-[76px]' : 'w-[248px]'
        }`}
      >
        {renderContent(collapsed, false)}
      </aside>

      {/* Mobile slide-over drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-sm"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 h-full w-[268px] max-w-[85vw] shadow-2xl">
            {renderContent(false, true)}
          </aside>
        </div>
      )}
    </>
  );
}
