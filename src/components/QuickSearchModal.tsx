import { FormEvent, useEffect, useMemo, useRef, useState } from 'react';
import { ExternalLink, Mic, MicOff, Search, X } from 'lucide-react';
import { LauncherApp } from '../types/launcher';
import { AppIcon } from './AppIcon';

interface SpeechRecognitionInstance {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
}

interface SpeechRecognitionConstructor {
  new (): SpeechRecognitionInstance;
}

declare global {
  interface Window {
    SpeechRecognition?: SpeechRecognitionConstructor;
    webkitSpeechRecognition?: SpeechRecognitionConstructor;
  }
}

interface QuickSearchModalProps {
  apps: LauncherApp[];
  micKeyLabel: string;
  autoStartVoice?: boolean;
  onLaunchApp: (app: LauncherApp) => void;
  onClose: () => void;
}

export function QuickSearchModal({
  apps,
  micKeyLabel,
  autoStartVoice = false,
  onLaunchApp,
  onClose,
}: QuickSearchModalProps) {
  const [query, setQuery] = useState('');
  const [listening, setListening] = useState(false);
  const [voiceNotice, setVoiceNotice] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);

  const speechSupported =
    typeof window !== 'undefined' &&
    Boolean(window.SpeechRecognition || window.webkitSpeechRecognition);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const stopListening = () => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // Ignore stop errors
      }
      recognitionRef.current = null;
    }
    setListening(false);
  };

  const startListening = () => {
    const SpeechCtor = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechCtor) {
      setVoiceNotice('Trình duyệt hiện tại chưa hỗ trợ nhận diện giọng nói. Bạn có thể gõ trực tiếp bên trên.');
      return;
    }
    stopListening();
    setVoiceNotice('');
    try {
      const recognition = new SpeechCtor();
      recognition.lang = 'vi-VN';
      recognition.interimResults = true;
      recognition.maxAlternatives = 1;
      recognition.onresult = (event) => {
        const parts: string[] = [];
        for (let i = 0; i < event.results.length; i++) {
          const item = event.results[i]?.[0]?.transcript;
          if (item) parts.push(item);
        }
        setQuery(parts.join(' ').trim());
      };
      recognition.onerror = () => {
        setListening(false);
        setVoiceNotice('Không thể thu âm từ micro. Hãy kiểm tra quyền micro hoặc nhập từ khóa.');
      };
      recognition.onend = () => {
        setListening(false);
      };
      recognitionRef.current = recognition;
      setListening(true);
      recognition.start();
    } catch {
      setListening(false);
      setVoiceNotice('Không khởi động được micro trên thiết bị này.');
    }
  };

  useEffect(() => {
    if (autoStartVoice && speechSupported) {
      startListening();
    }
    return () => stopListening();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const matchedApps = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return apps.slice(0, 6);
    return apps.filter(
      (app) =>
        app.name.toLowerCase().includes(q) ||
        app.subtitle.toLowerCase().includes(q)
    );
  }, [apps, query]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (matchedApps.length > 0 && query.trim()) {
      onLaunchApp(matchedApps[0]);
      onClose();
    }
  };

  const trimmed = query.trim();
  const youtubeUrl = `https://www.youtube.com/results?search_query=${encodeURIComponent(trimmed)}`;
  const googleUrl = `https://www.google.com/search?q=${encodeURIComponent(trimmed)}`;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/75 backdrop-blur-sm p-4 pt-16 sm:pt-24"
      role="dialog"
      aria-modal="true"
      aria-label="Tìm kiếm nhanh"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl rounded-2xl bg-[#10151f] border border-white/15 shadow-2xl overflow-hidden"
      >
        <form onSubmit={handleSubmit} className="flex items-center gap-3 px-5 py-4 border-b border-white/10">
          <Search className="w-5 h-5 text-[#f5f2eb]/55 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Tìm ứng dụng, kênh hoặc nói từ khóa..."
            className="flex-1 min-w-0 bg-transparent text-base text-[#f5f2eb] placeholder:text-[#f5f2eb]/40 focus:outline-none"
          />
          <button
            type="button"
            onClick={listening ? stopListening : startListening}
            title={listening ? 'Dừng nghe' : 'Tìm bằng giọng nói'}
            aria-label={listening ? 'Dừng nghe' : 'Tìm bằng giọng nói'}
            className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer tv-tile-transition ${
              listening
                ? 'bg-[#c94a3f] text-white'
                : 'bg-[#f5f2eb]/12 text-[#f5f2eb] hover:bg-[#f5f2eb]/20'
            }`}
          >
            {listening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
            <span>{listening ? 'Đang nghe...' : 'Mic'}</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng tìm kiếm"
            className="p-2 rounded-lg text-[#f5f2eb]/55 hover:text-[#f5f2eb] hover:bg-white/10 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </form>

        <div className="p-5 space-y-5 max-h-[65vh] overflow-y-auto">
          {voiceNotice && (
            <p className="text-xs text-[#f0c078] bg-[#2a2212]/70 border border-[#f0c078]/25 rounded-lg px-3.5 py-2.5">
              {voiceNotice}
            </p>
          )}

          {trimmed && (
            <div className="flex flex-wrap items-center gap-2.5">
              <a
                href={youtubeUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={onClose}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#d9a45b] text-[#090c12] text-xs font-medium hover:bg-[#e3b16d] tv-tile-transition"
              >
                <span>Tìm &ldquo;{trimmed}&rdquo; trên YouTube</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
              <a
                href={googleUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={onClose}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-white/10 text-[#f5f2eb] text-xs font-medium hover:bg-white/18 tv-tile-transition"
              >
                <span>Tìm trên Google</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          )}

          <div className="space-y-2">
            <p className="text-xs text-[#f5f2eb]/55">
              {trimmed ? 'Ứng dụng phù hợp' : 'Gợi ý mở nhanh'}
            </p>
            {matchedApps.length === 0 ? (
              <p className="text-sm text-[#f5f2eb]/60 py-4">
                Không có ứng dụng trùng khớp. Bạn có thể tìm trực tiếp trên YouTube hoặc Google ở trên.
              </p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {matchedApps.map((app) => (
                  <button
                    key={app.id}
                    type="button"
                    onClick={() => {
                      onLaunchApp(app);
                      onClose();
                    }}
                    className="flex items-center gap-3 p-3 rounded-xl bg-white/[0.04] border border-white/10 hover:border-[#d9a45b]/70 hover:bg-white/[0.08] text-left cursor-pointer tv-tile-transition"
                  >
                    <span
                      className="flex items-center justify-center w-12 h-7 rounded-md text-[#f5f2eb] shrink-0"
                      style={{ background: `radial-gradient(ellipse at 50% 40%, ${app.accent} 0%, #101520 130%)` }}
                      aria-hidden="true"
                    >
                      <AppIcon icon={app.icon} className="w-4 h-4" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-medium text-[#f5f2eb] truncate">
                        {app.name}
                      </span>
                      <span className="block text-xs text-[#f5f2eb]/55 truncate">
                        {app.subtitle}
                      </span>
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>

          <p className="text-xs text-[#f5f2eb]/45 pt-2 border-t border-white/10">
            Phím gọi nhanh đang gán: {micKeyLabel} · Nhấn Esc để đóng
          </p>
        </div>
      </div>
    </div>
  );
}
