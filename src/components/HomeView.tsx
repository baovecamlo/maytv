import { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, EyeOff, Mic, Moon, Plus } from 'lucide-react';
import { LauncherApp, LauncherSettings } from '../types/launcher';
import { formatVietnameseLunarDate } from '../utils/lunar';
import { AppIcon } from './AppIcon';

interface HomeViewProps {
  now: Date;
  settings: LauncherSettings;
  apps: LauncherApp[];
  onLaunchApp: (app: LauncherApp) => void;
  onToggleHidden: (appId: string) => void;
  onOpenAddApp: () => void;
  onOpenSearch: () => void;
  onOpenSettings: () => void;
  onEnterScreensaver: () => void;
}

export function formatTimeText(date: Date, clock24h: boolean, showSeconds: boolean) {
  let hours = date.getHours();
  const suffix = clock24h ? '' : hours >= 12 ? ' CH' : ' SA';
  if (!clock24h) {
    hours = hours % 12 || 12;
  }
  const hh = String(hours).padStart(2, '0');
  const mm = String(date.getMinutes()).padStart(2, '0');
  const ss = String(date.getSeconds()).padStart(2, '0');
  return {
    main: showSeconds ? `${hh}:${mm}:${ss}` : `${hh}:${mm}`,
    suffix,
  };
}

export function formatVietnameseDate(date: Date, showWeekday: boolean) {
  const weekdays = ['Chủ nhật', 'Thứ hai', 'Thứ ba', 'Thứ tư', 'Thứ năm', 'Thứ sáu', 'Thứ bảy'];
  const day = date.getDate();
  const month = date.getMonth() + 1;
  const year = date.getFullYear();
  return showWeekday
    ? `${weekdays[date.getDay()]}, ${day} tháng ${month}, ${year}`
    : `${day} tháng ${month}, ${year}`;
}

export function HomeView({
  now,
  settings,
  apps,
  onLaunchApp,
  onToggleHidden,
  onOpenAddApp,
  onOpenSearch,
  onOpenSettings,
  onEnterScreensaver,
}: HomeViewProps) {
  const [focusedIndex, setFocusedIndex] = useState(0);
  const itemRefs = useRef<(HTMLDivElement | null)[]>([]);
  const scrollRef = useRef<HTMLDivElement>(null);

  const time = formatTimeText(now, settings.clock24h, settings.showSeconds);
  const dateText = formatVietnameseDate(now, settings.showWeekday);
  const lunarText = formatVietnameseLunarDate(now);

  const visibleApps = useMemo(() => apps.filter((app) => !app.hidden), [apps]);
  const hiddenCount = apps.length - visibleApps.length;
  const focusedApp = visibleApps[focusedIndex] ?? null;

  useEffect(() => {
    if (focusedIndex >= visibleApps.length) {
      setFocusedIndex(0);
    }
  }, [visibleApps.length, focusedIndex]);

  // Smooth horizontal D-pad navigation across the dock bar
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
      if (visibleApps.length === 0) return;

      let nextIdx: number | null = null;
      if (e.key === 'ArrowRight') {
        nextIdx = (focusedIndex + 1) % visibleApps.length;
      } else if (e.key === 'ArrowLeft') {
        nextIdx = (focusedIndex - 1 + visibleApps.length) % visibleApps.length;
      } else if (e.key === 'Enter' && tag !== 'button' && tag !== 'a') {
        e.preventDefault();
        const target = visibleApps[focusedIndex];
        if (target) onLaunchApp(target);
        return;
      }

      if (nextIdx !== null) {
        e.preventDefault();
        setFocusedIndex(nextIdx);
        itemRefs.current[nextIdx]?.scrollIntoView({
          behavior: 'smooth',
          inline: 'center',
          block: 'nearest',
        });
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [visibleApps, focusedIndex, onLaunchApp]);

  const scrollDock = (direction: -1 | 1) => {
    if (!scrollRef.current) return;
    scrollRef.current.scrollBy({
      left: direction * 360,
      behavior: 'smooth',
    });
  };

  const cardWidthClass =
    settings.tileSize === 'compact'
      ? 'w-32 sm:w-36'
      : 'w-40 sm:w-44 md:w-48';

  return (
    <main className="relative z-10 min-h-[calc(100vh-76px)] w-full max-w-[1440px] mx-auto px-6 md:px-12 pt-10 md:pt-14 pb-8 flex flex-col justify-between gap-10">
      {/* Upper calm hero: clock, Vietnamese Gregorian + Lunar date, quick controls */}
      <section className="flex flex-col lg:flex-row lg:items-start justify-between gap-8">
        <div className="space-y-3">
          <div className="flex items-baseline gap-2.5">
            <h1 className="font-clock text-6xl sm:text-7xl md:text-[6rem] leading-none font-semibold tracking-tight text-[#f5f2eb]">
              {time.main}
            </h1>
            {time.suffix && (
              <span className="font-display text-2xl font-medium text-[#f5f2eb]/70">
                {time.suffix}
              </span>
            )}
          </div>
          <div className="space-y-1">
            <p className="text-base sm:text-lg text-[#f5f2eb]/90">{dateText}</p>
            <p className="text-sm sm:text-base text-[#f5f2eb]/68">{lunarText}</p>
            {settings.greetingLine.trim() && (
              <p className="text-xs text-[#f5f2eb]/55 pt-0.5">{settings.greetingLine}</p>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={onOpenSearch}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#d9a45b] text-[#090c12] text-sm font-medium hover:bg-[#e3b16d] whitespace-nowrap shrink-0 cursor-pointer tv-tile-transition"
          >
            <Mic className="w-4 h-4" />
            <span>Tìm kiếm</span>
          </button>
          <button
            type="button"
            onClick={onOpenAddApp}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#0d121a]/75 backdrop-blur-md text-[#f5f2eb] border border-white/15 text-sm font-medium hover:bg-[#1a2230]/85 whitespace-nowrap shrink-0 cursor-pointer tv-tile-transition"
          >
            <Plus className="w-4 h-4" />
            <span>Thêm ứng dụng</span>
          </button>
          <button
            type="button"
            onClick={onEnterScreensaver}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#0d121a]/75 backdrop-blur-md text-[#f5f2eb] border border-white/15 text-sm font-medium hover:bg-[#1a2230]/85 whitespace-nowrap shrink-0 cursor-pointer tv-tile-transition"
          >
            <Moon className="w-4 h-4" />
            <span>Màn hình chờ</span>
          </button>
        </div>
      </section>

      {/* Bottom floating Dock Bar (Projectivy-inspired horizontal banner dock) */}
      <section aria-label="Thanh dock ứng dụng" className="w-full space-y-4">
        {/* Focused app caption floating gently above the dock */}
        <div className="flex flex-wrap items-end justify-between gap-4 px-1 min-h-[2.25rem]">
          {focusedApp ? (
            <div className="min-w-0 space-y-0.5">
              <p className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-[#f5f2eb] truncate">
                {focusedApp.name}
              </p>
              <p className="text-xs text-[#f5f2eb]/60 truncate">{focusedApp.subtitle}</p>
            </div>
          ) : (
            <div />
          )}

          <div className="flex items-center gap-3 shrink-0">
            {hiddenCount > 0 && (
              <button
                type="button"
                onClick={onOpenSettings}
                className="text-xs text-[#f5f2eb]/60 hover:text-[#d9a45b] whitespace-nowrap cursor-pointer tv-tile-transition"
              >
                Đang ẩn {hiddenCount} ứng dụng · Hiện lại trong Cài đặt
              </button>
            )}
            {visibleApps.length > 4 && (
              <div className="hidden sm:flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => scrollDock(-1)}
                  aria-label="Cuộn dock sang trái"
                  className="p-2 rounded-full bg-[#0d121a]/75 border border-white/12 text-[#f5f2eb]/80 hover:text-[#f5f2eb] hover:bg-white/12 cursor-pointer tv-tile-transition"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => scrollDock(1)}
                  aria-label="Cuộn dock sang phải"
                  className="p-2 rounded-full bg-[#0d121a]/75 border border-white/12 text-[#f5f2eb]/80 hover:text-[#f5f2eb] hover:bg-white/12 cursor-pointer tv-tile-transition"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Floating frosted dock container */}
        <div className="relative rounded-2xl bg-[#0a0f18]/65 backdrop-blur-xl border border-white/14 shadow-[0_24px_60px_-16px_rgba(0,0,0,0.8)] px-4 sm:px-6 py-4 sm:py-5">
          {visibleApps.length === 0 ? (
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 py-3">
              <p className="text-sm text-[#f5f2eb]/72">
                Tất cả ứng dụng đang bị ẩn. Hãy bật hiện lại trong Cài đặt hoặc thêm ứng dụng mới.
              </p>
              <button
                type="button"
                onClick={onOpenSettings}
                className="px-4 py-2 rounded-lg bg-[#d9a45b] text-[#090c12] text-xs font-medium hover:bg-[#e3b16d] whitespace-nowrap cursor-pointer tv-tile-transition"
              >
                Mở Cài đặt
              </button>
            </div>
          ) : (
            <div
              ref={scrollRef}
              className="flex items-center gap-4 sm:gap-5 overflow-x-auto pt-3 pb-2 px-1"
            >
              {visibleApps.map((app, index) => {
                const isFocused = index === focusedIndex;
                return (
                  <div
                    key={app.id}
                    ref={(el) => {
                      itemRefs.current[index] = el;
                    }}
                    onMouseEnter={() => setFocusedIndex(index)}
                    className={`group relative shrink-0 ${cardWidthClass} flex flex-col items-center gap-2.5 ${
                      isFocused ? 'z-20' : 'z-10'
                    }`}
                  >
                    <div
                      className={`relative w-full aspect-video rounded-xl overflow-hidden tv-tile-transition ${
                        isFocused
                          ? 'scale-[1.09] -translate-y-1.5 border-2 border-[#f5f2eb] brightness-110'
                          : 'border border-white/12 opacity-80 hover:opacity-100'
                      }`}
                      style={{
                        background: `radial-gradient(ellipse at 50% 42%, ${app.accent}d0 0%, ${app.accent}48 54%, rgba(12,16,24,0.92) 100%)`,
                        boxShadow: isFocused
                          ? `0 18px 34px -8px rgba(0,0,0,0.82), 0 0 0 1px rgba(245,242,235,0.28), 0 8px 26px -6px ${app.accent}95`
                          : '0 8px 18px -10px rgba(0,0,0,0.6)',
                      }}
                    >
                      {isFocused && (
                        <span
                          key={`sheen-${app.id}-${focusedIndex}`}
                          className="tv-focus-sheen"
                          aria-hidden="true"
                        />
                      )}

                      <button
                        type="button"
                        onClick={() => onLaunchApp(app)}
                        aria-label={`Mở ${app.name}`}
                        className="relative w-full h-full flex items-center justify-center cursor-pointer active:scale-[0.96] tv-tile-transition focus-visible:outline-none"
                      >
                        <span
                          className={`flex items-center justify-center text-[#f5f2eb] drop-shadow-sm tv-tile-transition ${
                            isFocused ? 'scale-110' : 'scale-100'
                          }`}
                        >
                          <AppIcon
                            icon={app.icon}
                            className={
                              settings.tileSize === 'compact' ? 'w-7 h-7 sm:w-8 sm:h-8' : 'w-8 h-8 sm:w-9 sm:h-9'
                            }
                          />
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onToggleHidden(app.id);
                        }}
                        title="Ẩn ứng dụng khỏi thanh dock"
                        aria-label={`Ẩn ${app.name}`}
                        className="absolute top-1.5 right-1.5 p-1 rounded-md cursor-pointer text-[#f5f2eb]/85 bg-black/55 backdrop-blur-sm opacity-0 group-hover:opacity-100 focus-visible:opacity-100 hover:text-[#f5f2eb] hover:bg-black/85 tv-tile-transition"
                      >
                        <EyeOff className="w-3 h-3" />
                      </button>
                    </div>

                    <span
                      className={`w-full text-center text-xs tracking-tight truncate px-1 tv-tile-transition ${
                        isFocused
                          ? 'text-[#f5f2eb] font-semibold'
                          : 'text-[#f5f2eb]/60 font-medium'
                      }`}
                    >
                      {app.name}
                    </span>
                  </div>
                );
              })}

              {/* Add app quick slot at end of dock */}
              <div className={`shrink-0 ${cardWidthClass} flex flex-col items-center gap-2.5`}>
                <button
                  type="button"
                  onClick={onOpenAddApp}
                  aria-label="Thêm ứng dụng mới"
                  className="w-full aspect-video rounded-xl border border-dashed border-white/25 bg-white/[0.04] hover:bg-white/[0.1] hover:border-[#d9a45b] flex items-center justify-center text-[#f5f2eb]/65 hover:text-[#f5f2eb] cursor-pointer tv-tile-transition"
                >
                  <Plus className="w-7 h-7" />
                </button>
                <span className="w-full text-center text-xs text-[#f5f2eb]/55 font-medium truncate">
                  Thêm mới
                </span>
              </div>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
