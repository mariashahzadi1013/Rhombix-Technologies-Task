export type CategoryId =
  | 'punjabi'
  | 'hindi'
  | 'english'
  | 'pop'
  | 'romantic'
  | 'lofi'
  | 'hiphop'
  | 'rock'
  | 'classical'
  | 'workout'
  | 'sad';

export type NavView =
  | 'home'
  | 'explore'
  | 'search'
  | 'library'
  | 'playlists'
  | 'playlist-detail'
  | 'favorites'
  | 'recent';

export type RepeatMode = 'off' | 'all' | 'one';

export type ArtworkMotif = 'vinyl' | 'wave' | 'rings' | 'prism' | 'horizon' | 'grid';

export interface ArtworkConfig {
  image?: string;
  gradientFrom: string;
  gradientTo: string;
  accent: string;
  motif: ArtworkMotif;
  monogram: string;
}

export interface Track {
  id: string;
  title: string;
  artist: string;
  artistId: string;
  album: string;
  category: CategoryId;
  tags?: CategoryId[];
  duration: number; // nominal seconds (updated from HTML5 Audio metadata once loaded)
  year: number;
  bpm: number;
  audioUrl?: string;
  isPlayable?: boolean;
  availabilityNote?: string;
  searchKeywords?: string[];
  artwork: ArtworkConfig;
  plays: string;
  featured?: boolean;
  trending?: boolean;
  description: string;
}

export interface Category {
  id: CategoryId;
  name: string;
  subtitle: string;
  gradientFrom: string;
  gradientTo: string;
  accent: string;
  image?: string;
  motif: ArtworkMotif;
}

export interface Artist {
  id: string;
  name: string;
  genre: string;
  monthlyListeners: string;
  artwork: ArtworkConfig;
}

export interface Playlist {
  id: string;
  name: string;
  description: string;
  trackIds: string[];
  createdAt: number;
  isSystem?: boolean;
  artwork: ArtworkConfig;
}

export interface RecentlyPlayedEntry {
  trackId: string;
  playedAt: number;
}

export interface ToastMessage {
  id: string;
  text: string;
  tone: 'success' | 'info' | 'error';
}
