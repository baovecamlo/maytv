import { FormEvent, useState } from 'react';
import { X } from 'lucide-react';
import { APP_ACCENT_OPTIONS } from '../data/defaults';
import { AppIconKey, LauncherApp } from '../types/launcher';
import { AppIcon, ICON_OPTIONS } from './AppIcon';

interface AppEditorModalProps {
  initialApp?: LauncherApp | null;
  onSave: (app: LauncherApp) => void;
  onClose: () => void;
}

export function AppEditorModal({ initialApp, onSave, onClose }: AppEditorModalProps) {
  const [name, setName] = useState(initialApp?.name ?? '');
  const [subtitle, setSubtitle] = useState(initialApp?.subtitle ?? '');
  const [url, setUrl] = useState(initialApp?.url ?? '');
  const [icon, setIcon] = useState<AppIconKey>(initialApp?.icon ?? 'tv');
  const [accent, setAccent] = useState(initialApp?.accent ?? APP_ACCENT_OPTIONS[0].value);
  const [hidden, setHidden] = useState(initialApp?.hidden ?? false);
  const [error, setError] = useState('');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    if (!trimmedName) {
      setError('Vui lòng nhập tên ứng dụng.');
      return;
    }

    let normalizedUrl = url.trim();
    if (normalizedUrl && !/^https?:\/\//i.test(normalizedUrl)) {
      normalizedUrl = `https://${normalizedUrl}`;
    }

    onSave({
      id: initialApp?.id ?? `app-${Date.now()}`,
      name: trimmedName,
      subtitle: subtitle.trim() || 'Ứng dụng TV',
      icon,
      accent,
      url: normalizedUrl,
      hidden,
      internalAction: initialApp?.internalAction,
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="app-editor-title"
    >
      <div className="w-full max-w-lg rounded-2xl bg-[#111620] border border-white/15 p-6 shadow-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between gap-4 mb-6">
          <h2 id="app-editor-title" className="font-display text-xl font-semibold text-[#f5f2eb]">
            {initialApp ? 'Sửa ứng dụng' : 'Thêm ứng dụng mới'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng"
            className="p-2 rounded-lg text-[#f5f2eb]/65 hover:text-[#f5f2eb] hover:bg-white/10 cursor-pointer tv-tile-transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-xs font-medium text-[#f5f2eb]/75 mb-1.5">
              Tên ứng dụng
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                setError('');
              }}
              placeholder="Ví dụ: K+ Live, Báo Mới..."
              className="w-full px-3.5 py-2.5 rounded-lg bg-[#090c12] border border-white/15 text-sm text-[#f5f2eb] placeholder:text-[#f5f2eb]/35 focus:border-[#d9a45b] focus:outline-none"
            />
            {error && <p className="mt-1.5 text-xs text-[#f0877a]">{error}</p>}
          </div>

          <div>
            <label className="block text-xs font-medium text-[#f5f2eb]/75 mb-1.5">
              Mô tả ngắn
            </label>
            <input
              type="text"
              value={subtitle}
              onChange={(e) => setSubtitle(e.target.value)}
              placeholder="Ví dụ: Phim & thể thao"
              className="w-full px-3.5 py-2.5 rounded-lg bg-[#090c12] border border-white/15 text-sm text-[#f5f2eb] placeholder:text-[#f5f2eb]/35 focus:border-[#d9a45b] focus:outline-none"
            />
          </div>

          {!initialApp?.internalAction && (
            <div>
              <label className="block text-xs font-medium text-[#f5f2eb]/75 mb-1.5">
                Đường dẫn (URL)
              </label>
              <input
                type="text"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="https://..."
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#090c12] border border-white/15 text-sm text-[#f5f2eb] placeholder:text-[#f5f2eb]/35 focus:border-[#d9a45b] focus:outline-none"
              />
            </div>
          )}

          <div>
            <span className="block text-xs font-medium text-[#f5f2eb]/75 mb-2">Biểu tượng</span>
            <div className="grid grid-cols-6 gap-2">
              {ICON_OPTIONS.map((item) => (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => setIcon(item.key)}
                  title={item.label}
                  className={`flex flex-col items-center justify-center gap-1 py-2.5 rounded-lg border cursor-pointer tv-tile-transition ${
                    icon === item.key
                      ? 'bg-[#f5f2eb]/15 border-[#d9a45b] text-[#f5f2eb]'
                      : 'bg-[#090c12]/60 border-white/10 text-[#f5f2eb]/65 hover:text-[#f5f2eb] hover:border-white/25'
                  }`}
                >
                  <AppIcon icon={item.key} className="w-4 h-4" />
                  <span className="text-[11px] leading-none">{item.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <span className="block text-xs font-medium text-[#f5f2eb]/75 mb-2">Màu nền biểu tượng</span>
            <div className="flex flex-wrap items-center gap-2.5">
              {APP_ACCENT_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setAccent(opt.value)}
                  title={opt.label}
                  className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border text-xs cursor-pointer tv-tile-transition ${
                    accent === opt.value
                      ? 'border-[#f5f2eb] bg-white/10 text-[#f5f2eb]'
                      : 'border-white/10 bg-[#090c12]/60 text-[#f5f2eb]/70 hover:border-white/25'
                  }`}
                >
                  <span
                    className="w-3 h-3 rounded-sm shrink-0"
                    style={{ backgroundColor: opt.value }}
                    aria-hidden="true"
                  />
                  <span className="whitespace-nowrap">{opt.label}</span>
                </button>
              ))}
            </div>
          </div>

          <label className="flex items-center gap-3 cursor-pointer select-none pt-1">
            <input
              type="checkbox"
              checked={hidden}
              onChange={(e) => setHidden(e.target.checked)}
              className="w-4 h-4 accent-[#d9a45b]"
            />
            <span className="text-sm text-[#f5f2eb]/85">Ẩn ứng dụng này khỏi trang chủ</span>
          </label>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-white/10">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg text-sm font-medium text-[#f5f2eb]/75 hover:text-[#f5f2eb] hover:bg-white/10 cursor-pointer tv-tile-transition"
            >
              Hủy
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-lg text-sm font-medium bg-[#d9a45b] text-[#090c12] hover:bg-[#e3b16d] cursor-pointer tv-tile-transition"
            >
              {initialApp ? 'Lưu thay đổi' : 'Thêm ứng dụng'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
