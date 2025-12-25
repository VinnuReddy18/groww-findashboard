import { create } from 'zustand';
import { persist } from 'zustand/middleware';

type Theme = 'light' | 'dark' | 'system';

interface ThemeStore {
    theme: Theme;
    resolvedTheme: 'light' | 'dark';
    setTheme: (theme: Theme) => void;
    toggleTheme: () => void;
}

const getSystemTheme = (): 'light' | 'dark' => {
    if (typeof window === 'undefined') return 'dark';
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
};

const resolveTheme = (theme: Theme): 'light' | 'dark' => {
    if (theme === 'system') return getSystemTheme();
    return theme;
};

export const useThemeStore = create<ThemeStore>()(
    persist(
        (set, get) => ({
            theme: 'dark',
            resolvedTheme: 'dark',

            setTheme: (theme) => {
                const resolved = resolveTheme(theme);
                set({ theme, resolvedTheme: resolved });

                // Update document class
                if (typeof document !== 'undefined') {
                    document.documentElement.classList.remove('light', 'dark');
                    document.documentElement.classList.add(resolved);
                }
            },

            toggleTheme: () => {
                const current = get().theme;
                const newTheme = current === 'dark' ? 'light' : 'dark';
                get().setTheme(newTheme);
            },
        }),
        {
            name: 'finboard-theme',
            onRehydrateStorage: () => (state) => {
                if (state) {
                    const resolved = resolveTheme(state.theme);
                    state.resolvedTheme = resolved;
                    if (typeof document !== 'undefined') {
                        document.documentElement.classList.remove('light', 'dark');
                        document.documentElement.classList.add(resolved);
                    }
                }
            },
        }
    )
);
