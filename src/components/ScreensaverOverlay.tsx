import { useEffect, useState } from 'react';
import { WallpaperItem } from '../types/launcher';
import { formatVietnameseLunarDate } from '../utils/lunar';
import { formatTimeText, formatVietnameseDate } from './HomeView';

interface ScreensaverOverlayProps {
  now: Date;
  launcherName: string;
  clock24h: boolean;
  showSeconds: boolean;
  showWeekday: boolean;
  wallpapers: WallpaperItem[];
  activeWallpaperId: string;
  onExit: () => void;
}

export function ScreensaverOverlay({
  now,
  launcherName,
  clock24h,
  showSeconds,
  showWeekday,
  wallpapers,
  activeWallpaperId,
  onExit,
}: ScreensaverOverlayProps) {
  const startIdx = Math.max(
    0,
    wallpapers.findIndex((w) => w.id === activeWallpaperId)
  );
  const [slideIdx, setSlideIdx] = useState(startIdx);

  useEffect(() => {
    const interval = window.setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % Math.max(1, wallpapers.length));
    }, 18000);
    return () => window.clearInterval(interval);
  }, [wallpapers.length]);

  useEffect(() => {
    const handleWake = () => onExit();
    window.addEventListener('keydown', handleWake);
    return () => window.removeEventListener('keydown', handleWake);
  }, [onExit]);

  const currentWall = wallpapers[slideIdx] ?? wallpapers[0];
  const time = formatTimeText(now, clock24h, showSeconds);
  const dateText = formatVietnameseDate(now, showWeekday);
  const lunarText = formatVietnameseLunarDate(now);

  return (
    <div
      onClick={onExit}
      role="button"
      tabIndex={0}
      aria-label="Thoát màn hình chờ"
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') onExit();
      }}
      className="fixed inset-0 z-50 bg-[#05070b] cursor-pointer overflow-hidden select-none"
    >
      {currentWall && (
        <img
          src={currentWall.src}
          alt={currentWall.title}
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover opacity-55 tv-tile-transition"
        />
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/45 to-black/65" />

      <div className="relative z-10 h-full flex flex-col justify-between p-10 md:p-16">
        <div className="text-sm font-medium text-[#f5f2eb]/60">{launcherName}</div>

        <div className="ambient-clock-drift max-w-2xl">
          <div className="flex items-baseline gap-3">
            <span className="font-clock text-7xl sm:text-8xl md:text-[7.5rem] leading-none font-semibold tracking-tight text-[#f5f2eb]">
              {time.main}
            </span>
            {time.suffix && (
              <span className="font-display text-2xl font-medium text-[#f5f2eb]/70">
                {time.suffix}
              </span>
            )}
          </div>
          <p className="mt-4 text-lg text-[#f5f2eb]/80">{dateText}</p>
          <p className="mt-1 text-base text-[#f5f2eb]/60">{lunarText}</p>
        </div>

        <p className="text-xs text-[#f5f2eb]/45">
          Chạm vào màn hình hoặc nhấn phím bất kỳ để quay lại
        </p>
      </div>
    </div>
  );
}
