import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Bell, ExternalLink, X } from 'lucide-react';
import {
  DEFAULT_APPS,
  DEFAULT_MIC_KEY,
  DEFAULT_SETTINGS,
  DEFAULT_WALLPAPERS,
} from './data/defaults';
import {
  LauncherApp,
  LauncherSettings,
  LauncherView,
  WallpaperItem,
} from './types/launcher';
import { TopBar } from './components/TopBar';
import { HomeView } from './components/HomeView';
import { SettingsView } from './components/SettingsView';
import { AppEditorModal } from './components/AppEditorModal';
import { ScreensaverOverlay } from './components/ScreensaverOverlay';
import { QuickSearchModal } from './components/QuickSearchModal';

const STORAGE_KEYS = {
  settings: 'maytv_settings_v2',
  apps: 'maytv_apps_v2',
  customWalls: 'maytv_custom_wallpapers_v2',
};

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

interface LaunchBanner {
  title: string;
  subtitle: string;
  url?: string;
}

export default function App() {
  const [settings, setSettings] = useState<LauncherSettings>(() => {
    const stored = readJson<Partial<LauncherSettings>>(STORAGE_KEYS.settings, {});
    return {
      ...DEFAULT_SETTINGS,
      ...stored,
      greetingLine:
        stored.greetingLine === 'Không gian giải trí gia đình' ? '' : stored.greetingLine ?? '',
      micKey: { ...DEFAULT_MIC_KEY, ...(stored.micKey ?? {}) },
    };
  });
  const [apps, setApps] = useState<LauncherApp[]>(() =>
    readJson<LauncherApp[]>(STORAGE_KEYS.apps, DEFAULT_APPS)
  );
  const [customWallpapers, setCustomWallpapers] = useState<WallpaperItem[]>(() =>
    readJson<WallpaperItem[]>(STORAGE_KEYS.customWalls, [])
  );

  const [activeView, setActiveView] = useState<LauncherView>('home');
  const [now, setNow] = useState<Date>(() => new Date());
  const [screensaverActive, setScreensaverActive] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchAutoVoice, setSearchAutoVoice] = useState(false);
  const [capturingKey, setCapturingKey] = useState(false);
  const [editingApp, setEditingApp] = useState<LauncherApp | null | 'new'>(null);
  const [banner, setBanner] = useState<LaunchBanner | null>(null);

  const idleTimerRef = useRef<number | null>(null);

  const allWallpapers = useMemo(
    () => [...customWallpapers, ...DEFAULT_WALLPAPERS],
    [customWallpapers]
  );

  const activeWallpaper = useMemo(
    () =>
      allWallpapers.find((w) => w.id === settings.activeWallpaperId) ?? DEFAULT_WALLPAPERS[0],
    [allWallpapers, settings.activeWallpaperId]
  );

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.settings, JSON.stringify(settings));
    } catch {
      // Ignore quota errors
    }
  }, [settings]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.apps, JSON.stringify(apps));
    } catch {
      // Ignore quota errors
    }
  }, [apps]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.customWalls, JSON.stringify(customWallpapers));
    } catch {
      // Ignore quota errors
    }
  }, [customWallpapers]);

  useEffect(() => {
    const label = settings.launcherName.trim() || 'Mây TV';
    document.title = `${label} — Giao diện Launcher TV`;
  }, [settings.launcherName]);

  useEffect(() => {
    const interval = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(interval);
  }, []);

  // Auto idle screensaver
  const resetIdleTimer = useCallback(() => {
    if (idleTimerRef.current) window.clearTimeout(idleTimerRef.current);
    if (settings.screensaverMinutes <= 0 || screensaverActive || searchOpen) return;
    idleTimerRef.current = window.setTimeout(() => {
      setScreensaverActive(true);
    }, settings.screensaverMinutes * 60 * 1000);
  }, [settings.screensaverMinutes, screensaverActive, searchOpen]);

  useEffect(() => {
    resetIdleTimer();
    const events = ['mousemove', 'keydown', 'click', 'touchstart'];
    events.forEach((ev) => window.addEventListener(ev, resetIdleTimer, { passive: true }));
    return () => {
      if (idleTimerRef.current) window.clearTimeout(idleTimerRef.current);
      events.forEach((ev) => window.removeEventListener(ev, resetIdleTimer));
    };
  }, [resetIdleTimer]);

  const handleLaunchApp = useCallback((app: LauncherApp) => {
    if (app.internalAction === 'search') {
      setSearchAutoVoice(false);
      setSearchOpen(true);
      return;
    }
    if (app.internalAction === 'settings') {
      setActiveView('settings');
      return;
    }
    if (app.url) {
      setBanner({
        title: `Sẵn sàng mở ${app.name}`,
        subtitle: app.url,
        url: app.url,
      });
    }
  }, []);

  const triggerMicKeyAction = useCallback(
    (autoVoice: boolean) => {
      const { action, targetAppId } = settings.micKey;
      if (action === 'youtube-search') {
        setBanner({
          title: 'Tìm kiếm YouTube',
          subtitle: 'Nhấn để mở trang tìm kiếm YouTube.',
          url: 'https://www.youtube.com/results?search_query=',
        });
        return;
      }
      if (action === 'google-search') {
        setBanner({
          title: 'Tìm kiếm Google',
          subtitle: 'Nhấn để mở trang tìm kiếm Google.',
          url: 'https://www.google.com',
        });
        return;
      }
      if (action === 'open-app') {
        const target = apps.find((a) => a.id === targetAppId) ?? apps.find((a) => Boolean(a.url));
        if (target) {
          handleLaunchApp(target);
          return;
        }
      }
      setSearchAutoVoice(autoVoice);
      setSearchOpen(true);
    },
    [settings.micKey, apps, handleLaunchApp]
  );

  // Global remote Mic / Search key listener
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (capturingKey) return;

      if (e.key === 'Escape') {
        if (searchOpen) setSearchOpen(false);
        else if (editingApp) setEditingApp(null);
        else if (screensaverActive) setScreensaverActive(false);
        else if (activeView !== 'home') setActiveView('home');
        return;
      }

      const tag = (e.target as HTMLElement | null)?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
      if (!settings.micKey.enabled || editingApp) return;

      const configured = settings.micKey;
      const matchesConfigured =
        e.key === configured.key ||
        (configured.code && e.code === configured.code) ||
        (configured.keyCode > 0 && e.keyCode === configured.keyCode);
      const matchesFallbackSlash = e.key === '/' && configured.key === 'BrowserSearch';

      if (matchesConfigured || matchesFallbackSlash) {
        e.preventDefault();
        if (screensaverActive) setScreensaverActive(false);
        triggerMicKeyAction(matchesConfigured && e.key !== '/');
      }
    };

    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [
    capturingKey,
    searchOpen,
    editingApp,
    screensaverActive,
    activeView,
    settings.micKey,
    triggerMicKeyAction,
  ]);

  const handleUpdateSettings = useCallback((patch: Partial<LauncherSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  }, []);

  const handleToggleHidden = useCallback((appId: string) => {
    setApps((prev) => {
      const target = prev.find((a) => a.id === appId);
      if (target) {
        setBanner({
          title: target.hidden ? `Đã hiện lại ${target.name}` : `Đã ẩn ${target.name}`,
          subtitle: target.hidden
            ? 'Ứng dụng đã hiển thị lại trên thanh dock.'
            : 'Bạn có thể hiện lại ứng dụng bất cứ lúc nào trong Cài đặt.',
        });
      }
      return prev.map((a) => (a.id === appId ? { ...a, hidden: !a.hidden } : a));
    });
  }, []);

  const handleSaveApp = useCallback((saved: LauncherApp) => {
    setApps((prev) => {
      const exists = prev.some((a) => a.id === saved.id);
      if (exists) return prev.map((a) => (a.id === saved.id ? saved : a));
      return [...prev, saved];
    });
  }, []);

  const handleDeleteApp = useCallback((appId: string) => {
    setApps((prev) => prev.filter((a) => a.id !== appId));
  }, []);

  const handleUploadWallpaper = useCallback((item: WallpaperItem) => {
    setCustomWallpapers((prev) => [item, ...prev]);
    setSettings((prev) => ({ ...prev, activeWallpaperId: item.id }));
  }, []);

  const handleDeleteWallpaper = useCallback((id: string) => {
    setCustomWallpapers((prev) => prev.filter((w) => w.id !== id));
    setSettings((prev) =>
      prev.activeWallpaperId === id
        ? { ...prev, activeWallpaperId: DEFAULT_WALLPAPERS[0].id }
        : prev
    );
  }, []);

  const handleOpenAndroidSetting = useCallback((label: string, action: string) => {
    const intentUrl = `intent:#Intent;action=${action};end`;
    const isAndroid = /Android/i.test(navigator.userAgent);
    if (isAndroid) {
      window.location.href = intentUrl;
      return;
    }
    setBanner({
      title: `Cài đặt Android: ${label}`,
      subtitle: `Mã intent: ${action} (hoạt động trực tiếp trên thiết bị Android / Android TV).`,
      url: intentUrl,
    });
  }, []);

  const handleResetDefaults = useCallback(() => {
    setSettings(DEFAULT_SETTINGS);
    setApps(DEFAULT_APPS);
    setCustomWallpapers([]);
    setBanner({
      title: 'Đã khôi phục mặc định',
      subtitle: 'Tên launcher, hình nền, phím Mic và ứng dụng đã quay về ban đầu.',
    });
  }, []);

  return (
    <div className="relative min-h-screen bg-[#090c12] text-[#f5f2eb] overflow-x-hidden">
      {/* Fullscreen wallpaper backdrop with measured scrim */}
      <div className="fixed inset-0 z-0 pointer-events-none bg-[#090c12]">
        <img
          src={activeWallpaper.src}
          alt={activeWallpaper.title}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover"
        />
        <div
          className="absolute inset-0 bg-[#070a0f]"
          style={{ opacity: settings.dimLevel / 100 }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/45 via-transparent to-black/75" />
      </div>

      <TopBar
        launcherName={settings.launcherName}
        activeView={activeView}
        onNavigate={setActiveView}
        onOpenSearch={() => {
          setSearchAutoVoice(false);
          setSearchOpen(true);
        }}
      />

      {/* Mobile navigation strip */}
      <nav
        aria-label="Điều hướng di động"
        className="relative z-10 flex sm:hidden items-center gap-2 px-4 py-2.5 border-b border-white/10"
      >
        <button
          type="button"
          onClick={() => setActiveView('home')}
          className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap cursor-pointer ${
            activeView === 'home' ? 'bg-[#f5f2eb] text-[#090c12]' : 'text-[#f5f2eb]/70'
          }`}
        >
          Trang chủ
        </button>
        <button
          type="button"
          onClick={() => {
            setSearchAutoVoice(false);
            setSearchOpen(true);
          }}
          className="px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap text-[#f5f2eb]/70 cursor-pointer"
        >
          Tìm kiếm
        </button>
      </nav>

      {activeView === 'home' && (
        <HomeView
          now={now}
          settings={settings}
          apps={apps}
          onLaunchApp={handleLaunchApp}
          onToggleHidden={handleToggleHidden}
          onOpenAddApp={() => setEditingApp('new')}
          onOpenSearch={() => {
            setSearchAutoVoice(false);
            setSearchOpen(true);
          }}
          onOpenSettings={() => setActiveView('settings')}
          onEnterScreensaver={() => setScreensaverActive(true)}
        />
      )}

      {activeView === 'settings' && (
        <SettingsView
          settings={settings}
          apps={apps}
          wallpapers={allWallpapers}
          onUpdateSettings={handleUpdateSettings}
          onUploadWallpaper={handleUploadWallpaper}
          onDeleteWallpaper={handleDeleteWallpaper}
          onEnterScreensaver={() => setScreensaverActive(true)}
          onTestMicKey={() => triggerMicKeyAction(false)}
          onCapturingChange={setCapturingKey}
          onEditApp={(app) => setEditingApp(app)}
          onAddApp={() => setEditingApp('new')}
          onToggleHidden={handleToggleHidden}
          onDeleteApp={handleDeleteApp}
          onOpenAndroidSetting={handleOpenAndroidSetting}
          onResetDefaults={handleResetDefaults}
        />
      )}

      {searchOpen && (
        <QuickSearchModal
          apps={apps.filter((a) => !a.hidden)}
          micKeyLabel={settings.micKey.label}
          autoStartVoice={searchAutoVoice}
          onLaunchApp={handleLaunchApp}
          onClose={() => setSearchOpen(false)}
        />
      )}

      {editingApp && (
        <AppEditorModal
          initialApp={editingApp === 'new' ? null : editingApp}
          onSave={handleSaveApp}
          onClose={() => setEditingApp(null)}
        />
      )}

      {screensaverActive && (
        <ScreensaverOverlay
          now={now}
          launcherName={settings.launcherName || 'Mây TV'}
          clock24h={settings.clock24h}
          showSeconds={settings.showSeconds}
          showWeekday={settings.showWeekday}
          wallpapers={allWallpapers}
          activeWallpaperId={settings.activeWallpaperId}
          onExit={() => setScreensaverActive(false)}
        />
      )}

      {banner && (
        <div
          role="status"
          className="fixed bottom-6 right-6 z-40 w-[calc(100%-3rem)] max-w-sm rounded-xl bg-[#111620]/95 backdrop-blur-md border border-white/15 p-4 shadow-2xl flex items-start gap-3"
        >
          <Bell className="w-4 h-4 text-[#d9a45b] mt-0.5 shrink-0" />
          <div className="min-w-0 flex-1 space-y-1">
            <p className="text-sm font-medium text-[#f5f2eb] truncate">{banner.title}</p>
            <p className="text-xs text-[#f5f2eb]/65 truncate">{banner.subtitle}</p>
            {banner.url && (
              <a
                href={banner.url}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setBanner(null)}
                className="inline-flex items-center gap-1.5 mt-1.5 px-3 py-1.5 rounded-md bg-[#d9a45b] text-[#090c12] text-xs font-medium hover:bg-[#e3b16d] tv-tile-transition"
              >
                <span>Mở liên kết</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            )}
          </div>
          <button
            type="button"
            onClick={() => setBanner(null)}
            aria-label="Đóng thông báo"
            className="p-1 rounded-md text-[#f5f2eb]/55 hover:text-[#f5f2eb] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
}
