import { ChangeEvent, useEffect, useRef, useState } from 'react';
import {
  Bluetooth,
  Check,
  Clock,
  Eye,
  EyeOff,
  HardDrive,
  Info,
  LayoutGrid,
  Mic,
  Monitor,
  Moon,
  Pencil,
  Plus,
  RotateCcw,
  Settings,
  Trash2,
  Upload,
  Volume2,
  Wifi,
} from 'lucide-react';
import { DEFAULT_MIC_KEY, MIC_KEY_PRESETS } from '../data/defaults';
import {
  LauncherApp,
  LauncherSettings,
  MicKeyAction,
  MicKeyBinding,
  WallpaperItem,
} from '../types/launcher';
import { AppIcon } from './AppIcon';

interface SettingsViewProps {
  settings: LauncherSettings;
  apps: LauncherApp[];
  wallpapers: WallpaperItem[];
  onUpdateSettings: (patch: Partial<LauncherSettings>) => void;
  onUploadWallpaper: (item: WallpaperItem) => void;
  onDeleteWallpaper: (id: string) => void;
  onEnterScreensaver: () => void;
  onTestMicKey: () => void;
  onCapturingChange: (capturing: boolean) => void;
  onEditApp: (app: LauncherApp) => void;
  onAddApp: () => void;
  onToggleHidden: (appId: string) => void;
  onDeleteApp: (appId: string) => void;
  onOpenAndroidSetting: (label: string, action: string) => void;
  onResetDefaults: () => void;
}

const ANDROID_SETTINGS_ITEMS = [
  { id: 'main', label: 'Cài đặt chung', action: 'android.settings.SETTINGS', icon: Settings },
  { id: 'wifi', label: 'Wi-Fi & Mạng', action: 'android.settings.WIFI_SETTINGS', icon: Wifi },
  { id: 'bt', label: 'Bluetooth & Remote', action: 'android.settings.BLUETOOTH_SETTINGS', icon: Bluetooth },
  { id: 'display', label: 'Màn hình', action: 'android.settings.DISPLAY_SETTINGS', icon: Monitor },
  { id: 'sound', label: 'Âm thanh', action: 'android.settings.SOUND_SETTINGS', icon: Volume2 },
  { id: 'apps', label: 'Ứng dụng đã cài', action: 'android.settings.APPLICATION_SETTINGS', icon: LayoutGrid },
  { id: 'storage', label: 'Bộ nhớ', action: 'android.settings.INTERNAL_STORAGE_SETTINGS', icon: HardDrive },
  { id: 'date', label: 'Ngày & giờ', action: 'android.settings.DATE_SETTINGS', icon: Clock },
  { id: 'info', label: 'Thông tin TV', action: 'android.settings.DEVICE_INFO_SETTINGS', icon: Info },
];

export function SettingsView({
  settings,
  apps,
  wallpapers,
  onUpdateSettings,
  onUploadWallpaper,
  onDeleteWallpaper,
  onEnterScreensaver,
  onTestMicKey,
  onCapturingChange,
  onEditApp,
  onAddApp,
  onToggleHidden,
  onDeleteApp,
  onOpenAndroidSetting,
  onResetDefaults,
}: SettingsViewProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploadError, setUploadError] = useState('');
  const [capturing, setCapturing] = useState(false);

  const updateMicKey = (patch: Partial<MicKeyBinding>) => {
    onUpdateSettings({ micKey: { ...settings.micKey, ...patch } });
  };

  useEffect(() => {
    onCapturingChange(capturing);
    if (!capturing) return;

    const handleCapture = (e: KeyboardEvent) => {
      e.preventDefault();
      e.stopPropagation();
      if (e.key === 'Escape') {
        setCapturing(false);
        return;
      }
      const keyLabel =
        e.key === ' '
          ? 'Space'
          : e.key === 'BrowserSearch'
          ? 'Nút Search'
          : e.key === 'AudioRecord'
          ? 'Nút Mic'
          : e.key;
      const codeSuffix = e.keyCode ? ` (mã ${e.keyCode})` : '';
      updateMicKey({
        key: e.key,
        code: e.code || e.key,
        keyCode: e.keyCode || 0,
        label: `${keyLabel}${codeSuffix}`,
      });
      setCapturing(false);
    };

    window.addEventListener('keydown', handleCapture, true);
    return () => {
      window.removeEventListener('keydown', handleCapture, true);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [capturing, settings.micKey]);

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setUploadError('Vui lòng chọn tệp hình ảnh (JPG, PNG, WebP).');
      return;
    }
    if (file.size > 3.5 * 1024 * 1024) {
      setUploadError('Ảnh lớn hơn 3,5 MB có thể vượt quá bộ nhớ trình duyệt. Hãy chọn ảnh nhẹ hơn.');
      return;
    }

    setUploadError('');
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      if (!result) {
        setUploadError('Không thể đọc tệp ảnh đã chọn.');
        return;
      }
      onUploadWallpaper({
        id: `custom-${Date.now()}`,
        title: file.name.replace(/\.[^/.]+$/, '').slice(0, 40) || 'Ảnh tự tải lên',
        description: 'Hình nền tùy chỉnh lưu trên thiết bị này.',
        src: result,
        isCustom: true,
      });
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const linkableApps = apps.filter((a) => !a.internalAction);

  return (
    <main className="relative z-10 w-full max-w-[1180px] mx-auto px-6 md:px-12 pt-10 pb-16 space-y-8">
      <div className="border-b border-white/10 pb-6 space-y-2">
        <h1 className="font-display text-3xl md:text-4xl font-semibold tracking-tight text-[#f5f2eb]">
          Cài đặt {settings.launcherName || 'Mây TV'}
        </h1>
        <p className="text-sm text-[#f5f2eb]/70">
          Tùy chỉnh tên launcher, hình nền, gán phím tìm kiếm từ nút Mic trên remote, cài đặt hệ thống Android và quản lý ứng dụng.
        </p>
      </div>

      {/* Android System Settings integration */}
      <section className="rounded-2xl bg-[#0d121a]/82 backdrop-blur-md border border-white/12 p-6 md:p-8 space-y-5">
        <div className="space-y-1">
          <h2 className="font-display text-lg font-semibold text-[#f5f2eb]">
            Cài đặt hệ thống Android
          </h2>
          <p className="text-xs text-[#f5f2eb]/62">
            Lối tắt mở trực tiếp các mục cài đặt trên Android / Android TV qua giao thức intent chuẩn.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          {ANDROID_SETTINGS_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onOpenAndroidSetting(item.label, item.action)}
                className="group flex flex-col items-center justify-center gap-2.5 px-3 py-4 rounded-xl bg-[#090c12]/80 border border-white/12 hover:border-[#d9a45b] hover:bg-[#151c28] cursor-pointer tv-tile-transition"
              >
                <span className="flex items-center justify-center w-11 h-8 rounded-lg bg-white/10 text-[#f5f2eb] group-hover:bg-[#d9a45b] group-hover:text-[#090c12] tv-tile-transition">
                  <Icon className="w-4 h-4" strokeWidth={1.8} />
                </span>
                <span className="text-xs font-medium text-[#f5f2eb]/88 text-center whitespace-nowrap">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Remote Mic key binding */}
      <section className="rounded-2xl bg-[#0d121a]/82 backdrop-blur-md border border-white/12 p-6 md:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="font-display text-lg font-semibold text-[#f5f2eb]">
              Gán phím tìm kiếm từ nút Mic remote
            </h2>
            <p className="text-xs text-[#f5f2eb]/62">
              Nhấn nút ghi phím rồi bấm nút Mic/Tìm kiếm trên remote TV (hoặc phím bàn phím bất kỳ) để mở tìm kiếm nhanh.
            </p>
          </div>

          <button
            type="button"
            role="switch"
            aria-checked={settings.micKey.enabled}
            aria-label="Bật phím tìm kiếm remote"
            onClick={() => updateMicKey({ enabled: !settings.micKey.enabled })}
            className={`relative w-11 h-6 rounded-full shrink-0 cursor-pointer tv-tile-transition ${
              settings.micKey.enabled ? 'bg-[#d9a45b]' : 'bg-white/15'
            }`}
          >
            <span
              className={`block w-4 h-4 rounded-full bg-[#090c12] shadow transition-transform duration-150 ${
                settings.micKey.enabled ? 'translate-x-6' : 'translate-x-1'
              }`}
            />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-3">
            <span className="block text-xs font-medium text-[#f5f2eb]/75">Phím đang gán</span>
            <div className="flex items-center justify-between gap-3 px-4 py-3 rounded-lg bg-[#090c12] border border-white/15">
              <div className="flex items-center gap-2.5 min-w-0">
                <Mic className="w-4 h-4 text-[#d9a45b] shrink-0" />
                <span className="text-sm font-medium text-[#f5f2eb] truncate">
                  {capturing ? 'Đang chờ bạn bấm nút trên remote...' : settings.micKey.label}
                </span>
              </div>
              {settings.micKey.keyCode > 0 && !capturing && (
                <span className="text-xs font-mono tabular-nums text-[#f5f2eb]/50 shrink-0">
                  #{settings.micKey.keyCode}
                </span>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => setCapturing((prev) => !prev)}
                className={`px-4 py-2 rounded-lg text-xs font-medium whitespace-nowrap cursor-pointer tv-tile-transition ${
                  capturing
                    ? 'bg-[#c94a3f] text-white'
                    : 'bg-[#d9a45b] text-[#090c12] hover:bg-[#e3b16d]'
                }`}
              >
                {capturing ? 'Hủy (Esc)' : 'Nhấn để gán phím'}
              </button>
              <button
                type="button"
                onClick={onTestMicKey}
                className="px-4 py-2 rounded-lg bg-white/10 text-[#f5f2eb] text-xs font-medium hover:bg-white/18 whitespace-nowrap cursor-pointer tv-tile-transition"
              >
                Thử phím
              </button>
              <button
                type="button"
                onClick={() => updateMicKey(DEFAULT_MIC_KEY)}
                className="px-3.5 py-2 rounded-lg text-[#f5f2eb]/65 text-xs hover:text-[#f5f2eb] hover:bg-white/8 whitespace-nowrap cursor-pointer tv-tile-transition"
              >
                Đặt mặc định
              </button>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-[#f5f2eb]/75 mb-1.5">
                Khi bấm nút Mic sẽ thực hiện
              </label>
              <select
                value={settings.micKey.action}
                onChange={(e) => updateMicKey({ action: e.target.value as MicKeyAction })}
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#090c12] border border-white/15 text-sm text-[#f5f2eb] focus:border-[#d9a45b] focus:outline-none"
              >
                <option value="quick-search">Mở hộp tìm kiếm & giọng nói trên launcher</option>
                <option value="youtube-search">Mở tìm kiếm YouTube</option>
                <option value="google-search">Mở tìm kiếm Google</option>
                <option value="open-app">Mở ứng dụng đã chọn</option>
              </select>
            </div>

            {settings.micKey.action === 'open-app' && (
              <div>
                <label className="block text-xs font-medium text-[#f5f2eb]/75 mb-1.5">
                  Ứng dụng mở bằng nút Mic
                </label>
                <select
                  value={settings.micKey.targetAppId ?? linkableApps[0]?.id ?? ''}
                  onChange={(e) => updateMicKey({ targetAppId: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#090c12] border border-white/15 text-sm text-[#f5f2eb] focus:border-[#d9a45b] focus:outline-none"
                >
                  {linkableApps.map((app) => (
                    <option key={app.id} value={app.id}>
                      {app.name}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>
        </div>

        <div className="space-y-2 pt-2 border-t border-white/10">
          <span className="block text-xs text-[#f5f2eb]/55">Chọn nhanh mã phím TV phổ biến</span>
          <div className="flex flex-wrap items-center gap-2">
            {MIC_KEY_PRESETS.map((preset) => {
              const active = settings.micKey.key === preset.key;
              return (
                <button
                  key={preset.code}
                  type="button"
                  onClick={() =>
                    updateMicKey({
                      key: preset.key,
                      code: preset.code,
                      keyCode: preset.keyCode,
                      label: preset.label,
                    })
                  }
                  className={`px-3 py-1.5 rounded-md text-xs font-medium cursor-pointer tv-tile-transition ${
                    active
                      ? 'bg-[#f5f2eb] text-[#090c12]'
                      : 'bg-[#090c12] text-[#f5f2eb]/70 border border-white/10 hover:border-white/30'
                  }`}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Wallpapers (moved into Settings) */}
      <section className="rounded-2xl bg-[#0d121a]/82 backdrop-blur-md border border-white/12 p-6 md:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="font-display text-lg font-semibold text-[#f5f2eb]">Hình nền</h2>
            <p className="text-xs text-[#f5f2eb]/62">
              Chọn ảnh có sẵn, tải ảnh riêng từ máy hoặc chỉnh độ tối lớp phủ nền.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <input
              ref={inputRef}
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#d9a45b] text-[#090c12] text-xs font-medium hover:bg-[#e3b16d] whitespace-nowrap cursor-pointer tv-tile-transition"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>Tải ảnh từ máy</span>
            </button>
            <button
              type="button"
              onClick={onEnterScreensaver}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white/10 text-[#f5f2eb] text-xs font-medium hover:bg-white/18 whitespace-nowrap cursor-pointer tv-tile-transition"
            >
              <Moon className="w-3.5 h-3.5" />
              <span>Xem màn hình chờ</span>
            </button>
          </div>
        </div>

        {uploadError && (
          <p className="text-xs text-[#f0877a] bg-[#2a1414]/80 border border-[#f0877a]/30 rounded-lg px-4 py-2.5">
            {uploadError}
          </p>
        )}

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 py-3 border-y border-white/10">
          <span className="text-sm text-[#f5f2eb]/85">Độ tối lớp phủ nền</span>
          <div className="flex items-center gap-4 w-full sm:w-80">
            <input
              type="range"
              min={20}
              max={80}
              step={2}
              value={settings.dimLevel}
              onChange={(e) => onUpdateSettings({ dimLevel: Number(e.target.value) })}
              aria-label="Độ tối lớp phủ nền"
              className="flex-1 accent-[#d9a45b] cursor-pointer"
            />
            <span className="font-mono text-sm tabular-nums text-[#f5f2eb] w-11 text-right">
              {settings.dimLevel}%
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {wallpapers.map((wall) => {
            const isActive = wall.id === settings.activeWallpaperId;
            return (
              <div
                key={wall.id}
                className={`group rounded-xl overflow-hidden bg-[#090c12] border tv-tile-transition ${
                  isActive ? 'border-[#d9a45b]' : 'border-white/12 hover:border-white/30'
                }`}
              >
                <button
                  type="button"
                  onClick={() => onUpdateSettings({ activeWallpaperId: wall.id })}
                  className="relative block w-full aspect-video overflow-hidden cursor-pointer"
                >
                  <img
                    src={wall.src}
                    alt={wall.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover group-hover:scale-[1.03] tv-tile-transition"
                  />
                  {isActive && (
                    <span className="absolute top-2 right-2 inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#d9a45b] text-[#090c12] text-[11px] font-medium">
                      <Check className="w-3 h-3" />
                      <span>Đang dùng</span>
                    </span>
                  )}
                </button>
                <div className="flex items-center justify-between gap-2 px-3 py-2.5">
                  <span className="text-xs font-medium text-[#f5f2eb] truncate">{wall.title}</span>
                  {wall.isCustom && (
                    <button
                      type="button"
                      onClick={() => onDeleteWallpaper(wall.id)}
                      aria-label={`Xóa ${wall.title}`}
                      className="p-1 rounded text-[#f5f2eb]/50 hover:text-[#f0877a] cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Brand & Display */}
      <section className="rounded-2xl bg-[#0d121a]/82 backdrop-blur-md border border-white/12 p-6 md:p-8 space-y-6">
        <h2 className="font-display text-lg font-semibold text-[#f5f2eb]">Tên & hiển thị</h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-xs font-medium text-[#f5f2eb]/75 mb-1.5">
              Tên launcher hiển thị
            </label>
            <input
              type="text"
              value={settings.launcherName}
              maxLength={32}
              onChange={(e) => onUpdateSettings({ launcherName: e.target.value })}
              placeholder="Ví dụ: Mây TV, Phòng khách TV..."
              className="w-full px-3.5 py-2.5 rounded-lg bg-[#090c12] border border-white/15 text-sm text-[#f5f2eb] focus:border-[#d9a45b] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#f5f2eb]/75 mb-1.5">
              Dòng chào dưới đồng hồ
            </label>
            <input
              type="text"
              value={settings.greetingLine}
              maxLength={60}
              onChange={(e) => onUpdateSettings({ greetingLine: e.target.value })}
              placeholder="Để trống nếu muốn ẩn"
              className="w-full px-3.5 py-2.5 rounded-lg bg-[#090c12] border border-white/15 text-sm text-[#f5f2eb] focus:border-[#d9a45b] focus:outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <span className="block text-xs font-medium text-[#f5f2eb]/75 mb-2">
              Kích thước ô ứng dụng
            </span>
            <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-[#090c12] border border-white/10">
              <button
                type="button"
                onClick={() => onUpdateSettings({ tileSize: 'comfortable' })}
                className={`px-3.5 py-1.5 rounded-md text-xs font-medium cursor-pointer tv-tile-transition ${
                  settings.tileSize === 'comfortable'
                    ? 'bg-[#f5f2eb] text-[#090c12]'
                    : 'text-[#f5f2eb]/70 hover:text-[#f5f2eb]'
                }`}
              >
                Rộng rãi
              </button>
              <button
                type="button"
                onClick={() => onUpdateSettings({ tileSize: 'compact' })}
                className={`px-3.5 py-1.5 rounded-md text-xs font-medium cursor-pointer tv-tile-transition ${
                  settings.tileSize === 'compact'
                    ? 'bg-[#f5f2eb] text-[#090c12]'
                    : 'text-[#f5f2eb]/70 hover:text-[#f5f2eb]'
                }`}
              >
                Gọn gàng
              </button>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#f5f2eb]/75 mb-2">
              Tự bật màn hình chờ sau
            </label>
            <select
              value={settings.screensaverMinutes}
              onChange={(e) => onUpdateSettings({ screensaverMinutes: Number(e.target.value) })}
              className="w-full max-w-xs px-3.5 py-2 rounded-lg bg-[#090c12] border border-white/15 text-sm text-[#f5f2eb] focus:border-[#d9a45b] focus:outline-none"
            >
              <option value={0}>Không tự bật</option>
              <option value={2}>2 phút không thao tác</option>
              <option value={5}>5 phút không thao tác</option>
              <option value={10}>10 phút không thao tác</option>
              <option value={20}>20 phút không thao tác</option>
            </select>
          </div>
        </div>

        <div className="divide-y divide-white/10 pt-2 border-t border-white/10">
          {[
            {
              label: 'Định dạng 24 giờ',
              desc: 'Tắt để dùng hiển thị SA / CH (12 giờ).',
              checked: settings.clock24h,
              onToggle: () => onUpdateSettings({ clock24h: !settings.clock24h }),
            },
            {
              label: 'Hiển thị giây',
              desc: 'Cập nhật giây trực tiếp trên màn hình chính và màn hình chờ.',
              checked: settings.showSeconds,
              onToggle: () => onUpdateSettings({ showSeconds: !settings.showSeconds }),
            },
            {
              label: 'Hiển thị thứ trong tuần',
              desc: 'Ví dụ: Thứ sáu, 25 tháng 12, 2026.',
              checked: settings.showWeekday,
              onToggle: () => onUpdateSettings({ showWeekday: !settings.showWeekday }),
            },
          ].map((row) => (
            <div key={row.label} className="flex items-center justify-between gap-4 py-3.5 first:pt-2 last:pb-0">
              <div className="space-y-0.5">
                <p className="text-sm font-medium text-[#f5f2eb]">{row.label}</p>
                <p className="text-xs text-[#f5f2eb]/55">{row.desc}</p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={row.checked}
                aria-label={row.label}
                onClick={row.onToggle}
                className={`relative w-11 h-6 rounded-full shrink-0 cursor-pointer tv-tile-transition ${
                  row.checked ? 'bg-[#d9a45b]' : 'bg-white/15'
                }`}
              >
                <span
                  className={`block w-4 h-4 rounded-full bg-[#090c12] shadow transition-transform duration-150 ${
                    row.checked ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Manage apps */}
      <section className="rounded-2xl bg-[#0d121a]/82 backdrop-blur-md border border-white/12 p-6 md:p-8 space-y-5">
        <div className="flex items-center justify-between gap-4">
          <h2 className="font-display text-lg font-semibold text-[#f5f2eb]">Quản lý ứng dụng</h2>
          <button
            type="button"
            onClick={onAddApp}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#d9a45b] text-[#090c12] text-xs font-medium hover:bg-[#e3b16d] whitespace-nowrap cursor-pointer tv-tile-transition"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Thêm ứng dụng</span>
          </button>
        </div>

        <div className="divide-y divide-white/10">
          {apps.map((app) => (
            <div key={app.id} className="flex items-center justify-between gap-4 py-3.5">
              <div className={`flex items-center gap-3.5 min-w-0 ${app.hidden ? 'opacity-50' : ''}`}>
                <span
                  className="flex items-center justify-center w-12 h-7 rounded-md text-[#f5f2eb] shrink-0"
                  style={{ background: `radial-gradient(ellipse at 50% 40%, ${app.accent} 0%, #101520 130%)` }}
                  aria-hidden="true"
                >
                  <AppIcon icon={app.icon} className="w-4 h-4" />
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-medium text-[#f5f2eb] truncate">{app.name}</p>
                  <p className="text-xs text-[#f5f2eb]/55 truncate">
                    {app.url || app.subtitle}
                    {app.hidden ? ' · Đã ẩn khỏi trang chủ' : ''}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => onToggleHidden(app.id)}
                  title={app.hidden ? 'Hiện lại trên trang chủ' : 'Ẩn khỏi trang chủ'}
                  aria-label={app.hidden ? `Hiện ${app.name}` : `Ẩn ${app.name}`}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium cursor-pointer tv-tile-transition ${
                    app.hidden
                      ? 'bg-[#d9a45b]/20 text-[#d9a45b] hover:bg-[#d9a45b]/30'
                      : 'text-[#f5f2eb]/65 hover:text-[#f5f2eb] hover:bg-white/10'
                  }`}
                >
                  {app.hidden ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                  <span>{app.hidden ? 'Hiện' : 'Ẩn'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => onEditApp(app)}
                  aria-label={`Sửa ${app.name}`}
                  className="p-2 rounded-lg text-[#f5f2eb]/65 hover:text-[#f5f2eb] hover:bg-white/10 cursor-pointer tv-tile-transition"
                >
                  <Pencil className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onDeleteApp(app.id)}
                  aria-label={`Xóa ${app.name}`}
                  className="p-2 rounded-lg text-[#f5f2eb]/50 hover:text-[#f0877a] hover:bg-white/10 cursor-pointer tv-tile-transition"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* About & Reset */}
      <section className="rounded-2xl bg-[#0d121a]/82 backdrop-blur-md border border-white/12 p-6 md:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div className="space-y-1">
          <h2 className="font-display text-base font-semibold text-[#f5f2eb]">
            Thông tin & dữ liệu cục bộ
          </h2>
          <p className="text-xs text-[#f5f2eb]/60 max-w-xl">
            {settings.launcherName || 'Mây TV'} hoạt động trực tiếp trên trình duyệt, không có giới hạn dùng thử và không thông báo cập nhật. Mọi thiết lập được lưu trên thiết bị của bạn.
          </p>
        </div>

        <button
          type="button"
          onClick={onResetDefaults}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-white/10 text-[#f5f2eb] text-xs font-medium hover:bg-white/18 whitespace-nowrap shrink-0 cursor-pointer tv-tile-transition"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Khôi phục mặc định</span>
        </button>
      </section>
    </main>
  );
}
