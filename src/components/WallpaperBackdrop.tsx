import React, { useEffect, useState } from 'react';
import {
  resolveActiveWallpaper,
  ResolvedWallpaper,
} from '../utils/wallpaperManager';

interface WallpaperBackdropProps {
  effectiveTheme: 'light' | 'dark';
}

export const WallpaperBackdrop: React.FC<WallpaperBackdropProps> = ({
  effectiveTheme,
}) => {
  const [wallpaper, setWallpaper] = useState<ResolvedWallpaper>(() =>
    resolveActiveWallpaper(effectiveTheme)
  );

  useEffect(() => {
    const refresh = () => {
      setWallpaper(resolveActiveWallpaper(effectiveTheme));
    };
    refresh();
    window.addEventListener('wallpaper_changed', refresh);
    window.addEventListener('theme_changed', refresh);
    return () => {
      window.removeEventListener('wallpaper_changed', refresh);
      window.removeEventListener('theme_changed', refresh);
    };
  }, [effectiveTheme]);

  const hasImage = Boolean(wallpaper.src);

  return (
    <div
      className={`glassy-ambient-bg ${hasImage ? 'glassy-ambient-bg--has-image' : ''}`}
      aria-hidden="true"
    >
      {wallpaper.src && (
        <>
          <img
            src={wallpaper.src}
            alt=""
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-center transition-all duration-500 select-none pointer-events-none"
            style={{
              opacity: wallpaper.opacity / 100,
              filter: wallpaper.blur > 0 ? `blur(${wallpaper.blur}px)` : undefined,
              transform: wallpaper.blur > 0 ? 'scale(1.06)' : 'scale(1.01)',
            }}
          />
          <div
            className="absolute inset-0 pointer-events-none transition-colors duration-300"
            style={{
              background:
                effectiveTheme === 'light'
                  ? 'linear-gradient(135deg, rgba(244, 248, 253, 0.28) 0%, rgba(255, 255, 255, 0.16) 50%, rgba(235, 243, 252, 0.32) 100%)'
                  : 'linear-gradient(135deg, rgba(6, 11, 23, 0.34) 0%, rgba(10, 18, 36, 0.22) 50%, rgba(5, 10, 22, 0.42) 100%)',
            }}
          />
        </>
      )}
    </div>
  );
};
