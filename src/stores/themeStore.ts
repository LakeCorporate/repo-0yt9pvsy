import { create } from 'zustand';
import { DiagramTheme, diagramThemes, getThemeById } from '../themes/diagramThemes';

interface ThemeState {
  currentThemeId: string;
  currentTheme: DiagramTheme;
  availableThemes: DiagramTheme[];
  uiMode: 'light' | 'dark';

  setTheme: (themeId: string) => void;
  setUiMode: (mode: 'light' | 'dark') => void;
  toggleUiMode: () => void;
}

export const useThemeStore = create<ThemeState>((set) => ({
  currentThemeId: 'default',
  currentTheme: diagramThemes[0],
  availableThemes: diagramThemes,
  uiMode: 'light',

  setTheme: (themeId) => {
    const theme = getThemeById(themeId);
    set({ currentThemeId: themeId, currentTheme: theme });
  },

  setUiMode: (mode) => set({ uiMode: mode }),
  toggleUiMode: () => set(state => ({ uiMode: state.uiMode === 'light' ? 'dark' : 'light' })),
}));
