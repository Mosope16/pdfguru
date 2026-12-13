import {createContext, useContext} from 'react';

export type ColorMode = 'light' | 'dark';

export interface ThemeModeContextValue {
  mode: ColorMode;
  toggleMode: () => void;
}

export const ThemeModeContext = createContext<ThemeModeContextValue>({
  mode: 'light',
  toggleMode: () => {},
});

export function useThemeMode() {
  return useContext(ThemeModeContext);
}
