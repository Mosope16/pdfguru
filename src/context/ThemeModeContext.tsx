import {useEffect, useState, type ReactNode} from 'react';
import {ThemeModeContext, type ColorMode} from './themeMode';

export function ThemeModeProvider({children}: {children: ReactNode}) {
  const [mode, setMode] = useState<ColorMode>(() => {
    if (typeof window !== 'undefined') {
      const saved = window.localStorage.getItem('pdfguru-mode');
      if (saved === 'light' || saved === 'dark') {
        return saved;
      }
      if (window.matchMedia?.('(prefers-color-scheme: dark)').matches) {
        return 'dark';
      }
    }
    return 'light';
  });

  useEffect(() => {
    document.documentElement.dataset.theme = mode;
    document.documentElement.style.colorScheme = mode;
    try {
      window.localStorage.setItem('pdfguru-mode', mode);
    } catch {
      // Ignore storage failures in restricted contexts.
    }
  }, [mode]);

  const toggleMode = () => {
    setMode(prev => (prev === 'light' ? 'dark' : 'light'));
  };

  return (
    <ThemeModeContext.Provider value={{mode, toggleMode}}>
      {children}
    </ThemeModeContext.Provider>
  );
}
