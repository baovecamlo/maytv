import { LauncherView } from '../types/launcher';

interface TopBarProps {
  launcherName: string;
  activeView: LauncherView;
  onNavigate: (view: LauncherView) => void;
  onOpenSearch: () => void;
}

export function TopBar({ launcherName, activeView, onNavigate, onOpenSearch }: TopBarProps) {
  return (
    <header className="relative z-20 flex items-center justify-between gap-8 px-6 md:px-12 py-5 border-b border-white/10">
      {/* Zone 1: Single text element wordmark */}
      <button
        type="button"
        onClick={() => onNavigate('home')}
        className="font-display text-xl font-semibold tracking-tight text-[#f5f2eb] whitespace-nowrap shrink-0 cursor-pointer hover:opacity-85 tv-tile-transition"
      >
        {launcherName || 'Mây TV'}
      </button>

      {/* Zone 2: Concise single-line navigation links */}
      <nav aria-label="Điều hướng chính" className="hidden sm:flex items-center gap-7 text-sm font-medium">
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className={`relative py-1 whitespace-nowrap shrink-0 cursor-pointer tv-tile-transition ${
            activeView === 'home' ? 'text-[#f5f2eb]' : 'text-[#f5f2eb]/65 hover:text-[#f5f2eb]'
          }`}
        >
          Trang chủ
          {activeView === 'home' && (
            <span
              aria-hidden="true"
              className="absolute left-0 right-0 -bottom-0.5 h-[1.5px] bg-[#d9a45b]"
            />
          )}
        </button>
        <button
          type="button"
          onClick={onOpenSearch}
          className="relative py-1 whitespace-nowrap shrink-0 cursor-pointer text-[#f5f2eb]/65 hover:text-[#f5f2eb] tv-tile-transition"
        >
          Tìm kiếm
        </button>
      </nav>

      {/* Zone 3: 1 primary action */}
      <button
        type="button"
        onClick={() => onNavigate('settings')}
        className={`px-4 py-2 text-xs font-medium rounded-lg whitespace-nowrap shrink-0 cursor-pointer tv-tile-transition ${
          activeView === 'settings'
            ? 'bg-[#d9a45b] text-[#090c12]'
            : 'bg-[#f5f2eb]/12 text-[#f5f2eb] hover:bg-[#f5f2eb]/20 border border-white/15'
        }`}
      >
        Cài đặt
      </button>
    </header>
  );
}
