export type LauncherView = 'home' | 'settings';

export type AppIconKey =
  | 'tv'
  | 'play'
  | 'film'
  | 'music'
  | 'globe'
  | 'image'
  | 'radio'
  | 'gamepad'
  | 'compass'
  | 'folder'
  | 'clock'
  | 'sparkles'
  | 'newspaper'
  | 'headphones'
  | 'monitor';

export interface LauncherApp {
  id: string;
  name: string;
  subtitle: string;
  icon: AppIconKey;
  accent: string;
  url: string;
  hidden?: boolean;
  internalAction?: 'settings' | 'search';
}

export interface WallpaperItem {
  id: string;
  title: string;
  description: string;
  src: string;
  isCustom?: boolean;
}

export type MicKeyAction = 'quick-search' | 'youtube-search' | 'google-search' | 'open-app';

export interface MicKeyBinding {
  enabled: boolean;
  key: string; // KeyboardEvent.key
  code: string; // KeyboardEvent.code
  keyCode: number; // legacy Android TV remote keyCode fallback
  label: string; // Human-friendly display label
  action: MicKeyAction;
  targetAppId?: string;
}

export interface LauncherSettings {
  launcherName: string;
  greetingLine: string;
  activeWallpaperId: string;
  dimLevel: number; // 20 - 80
  clock24h: boolean;
  showSeconds: boolean;
  showWeekday: boolean;
  screensaverMinutes: number; // 0 = off
  tileSize: 'compact' | 'comfortable';
  micKey: MicKeyBinding;
}
