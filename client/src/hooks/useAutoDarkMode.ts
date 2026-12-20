import { useEffect } from 'react';

const QUERY = '(prefers-color-scheme: dark)';

/**
 * Follows the device's light/dark setting by toggling `.dark` on <html>.
 *
 * `enabled` should only be true on screens that use the theme tokens
 * (bg-card, text-fg, border-line...). Screens still using hard-coded
 * white/slate classes stay light so they never render half dark.
 */
export function useAutoDarkMode(enabled: boolean) {
  useEffect(() => {
    const root = document.documentElement;
    const media = window.matchMedia(QUERY);

    const apply = () => {
      root.classList.toggle('dark', enabled && media.matches);
    };

    apply();
    media.addEventListener('change', apply);
    return () => media.removeEventListener('change', apply);
  }, [enabled]);
}
