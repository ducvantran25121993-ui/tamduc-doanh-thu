import natureMistHillsLightImg from '../assets/images/nature_mist_hills_light_1796704384275.jpg';
import natureLakeTwilightDarkImg from '../assets/images/nature_lake_twilight_dark_1796704384384.jpg';
import auroraMistDaylightImg from '../assets/images/aurora_mist_daylight_1796704104161.jpg';
import auroraSkyNightImg from '../assets/images/aurora_sky_night_1796704105217.jpg';
import glassPearlLightImg from '../assets/images/glass_wave_pearl_light_1796703498242.jpg';
import glassPastelLightImg from '../assets/images/glass_wave_pastel_light_1796703499075.jpg';
import glassOceanDarkImg from '../assets/images/glass_wave_ocean_dark_1796703498721.jpg';
import glassAuroraDarkImg from '../assets/images/glass_wave_aurora_dark_1796703499626.jpg';

export type WallpaperId =
  | 'auto'
  | 'nature_mist_light'
  | 'nature_lake_dark'
  | 'aurora_daylight'
  | 'aurora_night'
  | 'pearl_light'
  | 'pastel_light'
  | 'ocean_dark'
  | 'aurora_dark'
  | 'custom'
  | 'none';

export interface WallpaperPreset {
  id: Exclude<WallpaperId, 'auto' | 'custom' | 'none'>;
  name: string;
  subtitle: string;
  mode: 'light' | 'dark';
  src: string;
  badge?: string;
}

export const WALLPAPER_PRESETS: WallpaperPreset[] = [
  {
    id: 'nature_mist_light',
    name: 'Đồi Xanh & Sương Sớm',
    subtitle: 'Thiên nhiên pastel dịu mắt ban ngày',
    mode: 'light',
    src: natureMistHillsLightImg,
    badge: 'Thiên nhiên',
  },
  {
    id: 'nature_lake_dark',
    name: 'Hồ Núi Chạng Vạng',
    subtitle: 'Mặt hồ tĩnh lặng sương mờ ban đêm',
    mode: 'dark',
    src: natureLakeTwilightDarkImg,
    badge: 'Thiên nhiên',
  },
  {
    id: 'aurora_daylight',
    name: 'Cực Quang Bình Minh',
    subtitle: 'Ánh sáng công nghệ dịu mắt',
    mode: 'light',
    src: auroraMistDaylightImg,
    badge: 'Aurora Sáng',
  },
  {
    id: 'aurora_night',
    name: 'Cực Quang Công Nghệ',
    subtitle: 'Dải cực quang xanh lục & cyan',
    mode: 'dark',
    src: auroraSkyNightImg,
    badge: 'Aurora Tối',
  },
  {
    id: 'pearl_light',
    name: 'Sóng Ngọc Trai & Lam',
    subtitle: 'Thủy tinh 3D sáng dịu mắt',
    mode: 'light',
    src: glassPearlLightImg,
    badge: 'Lụa 3D',
  },
  {
    id: 'pastel_light',
    name: 'Lụa Thạch Anh Hồng',
    subtitle: 'Lụa pha lê hồng ngọc nhẹ nhàng',
    mode: 'light',
    src: glassPastelLightImg,
    badge: 'Pastel',
  },
  {
    id: 'ocean_dark',
    name: 'Sóng Biển Sâu Cyan',
    subtitle: 'Thủy tinh 3D tối nổi bật',
    mode: 'dark',
    src: glassOceanDarkImg,
    badge: 'Thủy tinh 3D',
  },
  {
    id: 'aurora_dark',
    name: 'Lụa Kính Tím Indigo',
    subtitle: 'Lụa kính mờ tím indigo huyền bí',
    mode: 'dark',
    src: glassAuroraDarkImg,
    badge: 'Sang trọng',
  },
];

const WALLPAPER_ID_KEY = 'dashboard_wallpaper_id';
const WALLPAPER_OPACITY_KEY = 'dashboard_wallpaper_opacity';
const WALLPAPER_BLUR_KEY = 'dashboard_wallpaper_blur';
const WALLPAPER_CUSTOM_KEY = 'dashboard_wallpaper_custom_data';

export function getStoredWallpaperId(): WallpaperId {
  try {
    const saved = localStorage.getItem(WALLPAPER_ID_KEY) as WallpaperId | null;
    if (
      saved === 'auto' ||
      saved === 'nature_mist_light' ||
      saved === 'nature_lake_dark' ||
      saved === 'aurora_daylight' ||
      saved === 'aurora_night' ||
      saved === 'pearl_light' ||
      saved === 'pastel_light' ||
      saved === 'ocean_dark' ||
      saved === 'aurora_dark' ||
      saved === 'custom' ||
      saved === 'none'
    ) {
      return saved;
    }
  } catch {
    // ignore
  }
  return 'auto';
}

export function saveWallpaperId(id: WallpaperId): void {
  try {
    localStorage.setItem(WALLPAPER_ID_KEY, id);
  } catch {
    // ignore
  }
}

export function getStoredWallpaperOpacity(): number {
  try {
    const raw = localStorage.getItem(WALLPAPER_OPACITY_KEY);
    if (raw !== null) {
      const parsed = Number(raw);
      if (!Number.isNaN(parsed) && parsed >= 25 && parsed <= 100) {
        return parsed;
      }
    }
  } catch {
    // ignore
  }
  return 88;
}

export function saveWallpaperOpacity(opacity: number): void {
  try {
    localStorage.setItem(WALLPAPER_OPACITY_KEY, String(Math.max(25, Math.min(100, opacity))));
  } catch {
    // ignore
  }
}

export function getStoredWallpaperBlur(): number {
  try {
    const raw = localStorage.getItem(WALLPAPER_BLUR_KEY);
    if (raw !== null) {
      const parsed = Number(raw);
      if (!Number.isNaN(parsed) && parsed >= 0 && parsed <= 20) {
        return parsed;
      }
    }
  } catch {
    // ignore
  }
  return 0;
}

export function saveWallpaperBlur(blur: number): void {
  try {
    localStorage.setItem(WALLPAPER_BLUR_KEY, String(Math.max(0, Math.min(20, blur))));
  } catch {
    // ignore
  }
}

export function getStoredCustomWallpaper(): string | null {
  try {
    return localStorage.getItem(WALLPAPER_CUSTOM_KEY);
  } catch {
    return null;
  }
}

export function saveCustomWallpaper(dataUrl: string | null): boolean {
  try {
    if (!dataUrl) {
      localStorage.removeItem(WALLPAPER_CUSTOM_KEY);
      return true;
    }
    localStorage.setItem(WALLPAPER_CUSTOM_KEY, dataUrl);
    return true;
  } catch {
    return false;
  }
}

export function dispatchWallpaperChanged(): void {
  try {
    window.dispatchEvent(new CustomEvent('wallpaper_changed'));
  } catch {
    // ignore
  }
}

export interface ResolvedWallpaper {
  id: WallpaperId;
  src: string | null;
  label: string;
  opacity: number;
  blur: number;
}

export function resolveActiveWallpaper(effectiveTheme: 'light' | 'dark'): ResolvedWallpaper {
  const id = getStoredWallpaperId();
  const opacity = getStoredWallpaperOpacity();
  const blur = getStoredWallpaperBlur();

  if (id === 'none') {
    return { id, src: null, label: 'Màu thuần (Không ảnh)', opacity, blur };
  }

  if (id === 'custom') {
    const customSrc = getStoredCustomWallpaper();
    if (customSrc) {
      return { id, src: customSrc, label: 'Ảnh riêng của bạn', opacity, blur };
    }
  }

  if (id === 'auto') {
    const defaultPreset =
      effectiveTheme === 'light'
        ? WALLPAPER_PRESETS.find((p) => p.id === 'nature_mist_light')!
        : WALLPAPER_PRESETS.find((p) => p.id === 'nature_lake_dark')!;
    return {
      id: 'auto',
      src: defaultPreset.src,
      label: `Tự động · ${defaultPreset.name}`,
      opacity,
      blur,
    };
  }

  const found = WALLPAPER_PRESETS.find((p) => p.id === id);
  if (found) {
    return { id: found.id, src: found.src, label: found.name, opacity, blur };
  }

  const fallback =
    effectiveTheme === 'light'
      ? WALLPAPER_PRESETS[0]
      : WALLPAPER_PRESETS[1];
  return {
    id: 'auto',
    src: fallback.src,
    label: fallback.name,
    opacity,
    blur,
  };
}

export function compressWallpaperFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Không thể đọc file ảnh'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Định dạng ảnh không hợp lệ'));
      img.onload = () => {
        const maxWidth = 1920;
        const maxHeight = 1080;
        let { width, height } = img;
        if (width > maxWidth || height > maxHeight) {
          const ratio = Math.min(maxWidth / width, maxHeight / height);
          width = Math.round(width * ratio);
          height = Math.round(height * ratio);
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Trình duyệt không hỗ trợ xử lý ảnh'));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        try {
          const compressed = canvas.toDataURL('image/jpeg', 0.82);
          resolve(compressed);
        } catch (err) {
          reject(err);
        }
      };
      img.src = String(reader.result || '');
    };
    reader.readAsDataURL(file);
  });
}
