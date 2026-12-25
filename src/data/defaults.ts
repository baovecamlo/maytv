import { LauncherApp, LauncherSettings, MicKeyBinding, WallpaperItem } from '../types/launcher';

export const DEFAULT_WALLPAPERS: WallpaperItem[] = [
  {
    id: 'ha-long-dusk',
    title: 'Vịnh lúc chạng vạng',
    description: 'Mặt nước phẳng lặng và dãy đảo đá trong ánh hoàng hôn dịu.',
    src: '/src/assets/images/tv_wall_ha_long_dusk_1798205928162.jpg',
  },
  {
    id: 'misty-pine-ridge',
    title: 'Đỉnh thông trong sương',
    description: 'Dãy núi xanh thẫm ẩn hiện giữa sương sớm tĩnh lặng.',
    src: '/src/assets/images/tv_wall_misty_pine_ridge_1798205929008.jpg',
  },
  {
    id: 'warm-architecture',
    title: 'Kiến trúc bên hồ',
    description: 'Gỗ tuyết tùng ấm và bê tông tối giản phản chiếu mặt hồ đêm.',
    src: '/src/assets/images/tv_wall_warm_architecture_1798205930811.jpg',
  },
  {
    id: 'obsidian-dunes',
    title: 'Đồi cát hoàng hôn',
    description: 'Đường cong tối giản với viền sáng hổ phách trầm trên nền tối.',
    src: '/src/assets/images/tv_wall_obsidian_dunes_1798205930825.jpg',
  },
];

export const DEFAULT_APPS: LauncherApp[] = [
  {
    id: 'youtube',
    name: 'YouTube TV',
    subtitle: 'Video & âm nhạc',
    icon: 'play',
    accent: '#c94a3f',
    url: 'https://www.youtube.com',
    hidden: false,
  },
  {
    id: 'vtvgo',
    name: 'Truyền hình số',
    subtitle: 'Kênh trực tuyến',
    icon: 'tv',
    accent: '#3b7ea1',
    url: 'https://vtvgo.vn',
    hidden: false,
  },
  {
    id: 'netflix',
    name: 'Phim điện ảnh',
    subtitle: 'Kho phim dài tập',
    icon: 'film',
    accent: '#b83f37',
    url: 'https://www.netflix.com',
    hidden: false,
  },
  {
    id: 'fptplay',
    name: 'FPT Play',
    subtitle: 'Bóng đá & giải trí',
    icon: 'monitor',
    accent: '#d07d34',
    url: 'https://fptplay.vn',
    hidden: false,
  },
  {
    id: 'spotify',
    name: 'Âm nhạc',
    subtitle: 'Playlist & podcast',
    icon: 'headphones',
    accent: '#3e8c67',
    url: 'https://open.spotify.com',
    hidden: false,
  },
  {
    id: 'vieon',
    name: 'VieON',
    subtitle: 'Shows & truyền hình',
    icon: 'radio',
    accent: '#5d6fa3',
    url: 'https://vieon.vn',
    hidden: false,
  },
  {
    id: 'tv360',
    name: 'TV360',
    subtitle: 'Kênh tin tức & thể thao',
    icon: 'tv',
    accent: '#a95148',
    url: 'https://tv360.vn',
    hidden: false,
  },
  {
    id: 'browser',
    name: 'Trình duyệt web',
    subtitle: 'Mở trang bất kỳ',
    icon: 'globe',
    accent: '#4f7a8b',
    url: 'https://www.google.com',
    hidden: false,
  },
  {
    id: 'quick-search',
    name: 'Tìm kiếm nhanh',
    subtitle: 'Gõ hoặc nút mic remote',
    icon: 'compass',
    accent: '#5c7c73',
    url: '',
    hidden: false,
    internalAction: 'search',
  },
  {
    id: 'news',
    name: 'Điểm tin sáng',
    subtitle: 'Báo điện tử tổng hợp',
    icon: 'newspaper',
    accent: '#6c7a89',
    url: 'https://vnexpress.net',
    hidden: false,
  },
];

export const DEFAULT_MIC_KEY: MicKeyBinding = {
  enabled: true,
  key: 'BrowserSearch',
  code: 'BrowserSearch',
  keyCode: 84, // Android KEYCODE_SEARCH
  label: 'Nút Tìm kiếm / Mic (hoặc phím /)',
  action: 'quick-search',
};

export const MIC_KEY_PRESETS: { label: string; key: string; code: string; keyCode: number }[] = [
  { label: 'Nút Search (84)', key: 'BrowserSearch', code: 'BrowserSearch', keyCode: 84 },
  { label: 'Nút Mic / Voice (231)', key: 'AudioRecord', code: 'AudioRecord', keyCode: 231 },
  { label: 'Phím F4', key: 'F4', code: 'F4', keyCode: 115 },
  { label: 'Phím F8', key: 'F8', code: 'F8', keyCode: 119 },
  { label: 'Phím /', key: '/', code: 'Slash', keyCode: 191 },
];

export const DEFAULT_SETTINGS: LauncherSettings = {
  launcherName: 'Mây TV',
  greetingLine: '',
  activeWallpaperId: 'ha-long-dusk',
  dimLevel: 48,
  clock24h: true,
  showSeconds: false,
  showWeekday: true,
  screensaverMinutes: 5,
  tileSize: 'comfortable',
  micKey: DEFAULT_MIC_KEY,
};

export const APP_ACCENT_OPTIONS = [
  { label: 'Xanh biển trầm', value: '#3b7ea1' },
  { label: 'Hổ phách', value: '#c4833d' },
  { label: 'Đỏ gạch', value: '#b84a40' },
  { label: 'Xanh rừng', value: '#3e8c67' },
  { label: 'Xám đá', value: '#5c6b7a' },
  { label: 'Tím than', value: '#6a638f' },
];
