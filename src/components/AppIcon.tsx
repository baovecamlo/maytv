import {
  Clock,
  Compass,
  Film,
  Folder,
  Gamepad2,
  Globe,
  Headphones,
  Image,
  Monitor,
  Music,
  Newspaper,
  Play,
  Radio,
  Sparkles,
  Tv,
} from 'lucide-react';
import { AppIconKey } from '../types/launcher';

interface AppIconProps {
  icon: AppIconKey;
  className?: string;
}

export function AppIcon({ icon, className = 'w-6 h-6' }: AppIconProps) {
  switch (icon) {
    case 'tv':
      return <Tv className={className} strokeWidth={1.75} />;
    case 'play':
      return <Play className={className} strokeWidth={1.75} />;
    case 'film':
      return <Film className={className} strokeWidth={1.75} />;
    case 'music':
      return <Music className={className} strokeWidth={1.75} />;
    case 'globe':
      return <Globe className={className} strokeWidth={1.75} />;
    case 'image':
      return <Image className={className} strokeWidth={1.75} />;
    case 'radio':
      return <Radio className={className} strokeWidth={1.75} />;
    case 'gamepad':
      return <Gamepad2 className={className} strokeWidth={1.75} />;
    case 'compass':
      return <Compass className={className} strokeWidth={1.75} />;
    case 'folder':
      return <Folder className={className} strokeWidth={1.75} />;
    case 'clock':
      return <Clock className={className} strokeWidth={1.75} />;
    case 'sparkles':
      return <Sparkles className={className} strokeWidth={1.75} />;
    case 'newspaper':
      return <Newspaper className={className} strokeWidth={1.75} />;
    case 'headphones':
      return <Headphones className={className} strokeWidth={1.75} />;
    case 'monitor':
    default:
      return <Monitor className={className} strokeWidth={1.75} />;
  }
}

export const ICON_OPTIONS: { key: AppIconKey; label: string }[] = [
  { key: 'tv', label: 'TV' },
  { key: 'play', label: 'Video' },
  { key: 'film', label: 'Phim' },
  { key: 'headphones', label: 'Âm nhạc' },
  { key: 'globe', label: 'Web' },
  { key: 'radio', label: 'Kênh' },
  { key: 'gamepad', label: 'Game' },
  { key: 'image', label: 'Ảnh' },
  { key: 'newspaper', label: 'Tin tức' },
  { key: 'clock', label: 'Lịch' },
  { key: 'folder', label: 'Tệp' },
  { key: 'monitor', label: 'Màn hình' },
];
