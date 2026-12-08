import { defineStore } from 'pinia';

export type ThemeMode = 'light' | 'dark';

const STORAGE_KEY = 'theme-mode';

// 旧版自定义颜色系统遗留的 localStorage 键，统一清理
const LEGACY_KEYS = [
    'theme-primary',
    'theme-success',
    'theme-warning',
    'theme-danger',
    'theme-info',
    'header-bg-color',
    'header-text-color',
    'sidebar-bg-color',
    'sidebar-text-color',
    'page-bg-color',
    'box-bg-color',
    'page-text-color',
    'system-preset',
];

export const useThemeStore = defineStore('theme', {
    state: (): { mode: ThemeMode } => ({
        mode: localStorage.getItem(STORAGE_KEY) === 'dark' ? 'dark' : 'light',
    }),
    actions: {
        initTheme() {
            LEGACY_KEYS.forEach((key) => localStorage.removeItem(key));
            this.applyMode(this.mode);
        },
        setMode(mode: ThemeMode) {
            this.mode = mode;
            localStorage.setItem(STORAGE_KEY, mode);
            this.applyMode(mode);
        },
        toggleMode() {
            this.setMode(this.mode === 'dark' ? 'light' : 'dark');
        },
        applyMode(mode: ThemeMode) {
            // 颜色由 main.css 的 :root / html.dark 两套变量提供，
            // 这里只切换 Element Plus 暗色模式所需的 dark 类
            document.documentElement.classList.toggle('dark', mode === 'dark');
        },
    },
});
