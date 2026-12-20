import React, { createContext, useContext, useEffect, useState } from 'react';

/** What the user picked. 'system' follows the device's light/dark setting. */
export type ThemePreference = 'light' | 'dark' | 'system';

interface ThemeContextValue {
  preference: ThemePreference;
  setPreference: (p: ThemePreference) => void;
  /** The theme actually shown right now. */
  resolved: 'light' | 'dark';
}

// Also read by the inline script in index.html, so keep the two in sync.
export const THEME_STORAGE_KEY = 'favour_theme';
const QUERY = '(prefers-color-scheme: dark)';

const readPreference = (): ThemePreference => {
  try {
    const v = localStorage.getItem(THEME_STORAGE_KEY);
    return v === 'dark' || v === 'system' ? v : 'light';
  } catch {
    return 'light';
  }
};

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [preference, setPreferenceState] = useState<ThemePreference>(readPreference);
  const [systemDark, setSystemDark] = useState(() => window.matchMedia(QUERY).matches);

  // Track the device setting so "Automatic" updates live.
  useEffect(() => {
    const media = window.matchMedia(QUERY);
    const onChange = () => setSystemDark(media.matches);
    media.addEventListener('change', onChange);
    return () => media.removeEventListener('change', onChange);
  }, []);

  const resolved: 'light' | 'dark' = preference === 'dark' || (preference === 'system' && systemDark) ? 'dark' : 'light';

  // One class on <html> controls the whole app, so every page matches.
  useEffect(() => {
    document.documentElement.classList.toggle('dark', resolved === 'dark');
  }, [resolved]);

  const setPreference = (p: ThemePreference) => {
    setPreferenceState(p);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, p);
    } catch {
      // Storage can be unavailable (private mode); the choice still applies for this visit.
    }
  };

  return <ThemeContext.Provider value={{ preference, setPreference, resolved }}>{children}</ThemeContext.Provider>;
};

export const useTheme = () => {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used inside ThemeProvider');
  return ctx;
};
