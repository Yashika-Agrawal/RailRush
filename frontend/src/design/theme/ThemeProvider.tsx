import React, { createContext, useContext, useEffect, useState } from 'react';

type Theme = 'dark' | 'light';

interface ThemeContextType {
  theme: Theme;
  calmMode: boolean;
  isSystemCalm: boolean;
  setTheme: (theme: Theme) => void;
  toggleTheme: () => void;
  setCalmMode: (calm: boolean) => void;
  toggleCalmMode: () => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

const THEME_STORAGE_KEY = 'railrush_theme';
const CALM_STORAGE_KEY = 'railrush_calm_mode';

function safeGet(key: string): string | null {
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function safeSet(key: string, value: string): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Ignore storage errors (e.g. blocked third-party storage / SecurityError)
  }
}

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setThemeState] = useState<Theme>(() => {
    if (typeof window === 'undefined') return 'dark';
    const saved = safeGet(THEME_STORAGE_KEY) as Theme | null;
    if (saved === 'light' || saved === 'dark') return saved;
    // Check system preference if no explicit saved choice
    if (window.matchMedia('(prefers-color-scheme: light)').matches) {
      return 'light';
    }
    // Default is Night Service (Dark)
    return 'dark';
  });

  const [osPrefersReducedMotion, setOsPrefersReducedMotion] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  const [userCalm, setUserCalm] = useState<boolean>(() => {
    const saved = safeGet(CALM_STORAGE_KEY);
    if (saved !== null) return saved === 'true';
    if (typeof window !== 'undefined') {
      // @ts-expect-error - navigator.connection is non-standard but supported on Chromium
      return navigator.connection?.saveData === true;
    }
    return false;
  });

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (e: MediaQueryListEvent) => setOsPrefersReducedMotion(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const effectiveCalm = osPrefersReducedMotion || userCalm;

  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute('data-theme', theme);
    safeSet(THEME_STORAGE_KEY, theme);
  }, [theme]);

  useEffect(() => {
    const root = document.documentElement;
    if (effectiveCalm) {
      root.setAttribute('data-calm-mode', 'true');
    } else {
      root.removeAttribute('data-calm-mode');
    }
    safeSet(CALM_STORAGE_KEY, String(userCalm));
  }, [effectiveCalm, userCalm]);

  const setTheme = (t: Theme) => setThemeState(t);
  const toggleTheme = () => setThemeState((prev) => (prev === 'dark' ? 'light' : 'dark'));

  const setCalmMode = (calm: boolean) => setUserCalm(calm);
  const toggleCalmMode = () => setUserCalm((prev) => !prev);

  return (
    <ThemeContext.Provider
      value={{
        theme,
        calmMode: effectiveCalm,
        isSystemCalm: osPrefersReducedMotion,
        setTheme,
        toggleTheme,
        setCalmMode,
        toggleCalmMode,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = (): ThemeContextType => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};
