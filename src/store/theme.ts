import { defineStore } from "pinia";

export type ThemeMode = "light" | "dark";

// 主题切换动画的圆心（点击/开关的位置），不传则从屏幕中心扩散
export interface ThemeOrigin {
  x: number;
  y: number;
}

// 正在播放的过渡帘幕；播放期间再次切换则直接切主题
let veilEl: HTMLElement | null = null;

const STORAGE_KEY = "theme-mode";

// 旧版自定义颜色系统遗留的 localStorage 键，统一清理
const LEGACY_KEYS = [
  "theme-primary",
  "theme-success",
  "theme-warning",
  "theme-danger",
  "theme-info",
  "header-bg-color",
  "header-text-color",
  "sidebar-bg-color",
  "sidebar-text-color",
  "page-bg-color",
  "box-bg-color",
  "page-text-color",
  "system-preset",
];

export const useThemeStore = defineStore("theme", {
  state: (): { mode: ThemeMode } => ({
    mode: localStorage.getItem(STORAGE_KEY) === "dark" ? "dark" : "light",
  }),
  actions: {
    initTheme() {
      LEGACY_KEYS.forEach((key) => localStorage.removeItem(key));
      this.applyMode(this.mode);
    },
    setMode(mode: ThemeMode, origin?: ThemeOrigin) {
      if (this.mode === mode) return;
      localStorage.setItem(STORAGE_KEY, mode);
      this.applyWithVeil(mode, origin);
    },
    toggleMode(origin?: ThemeOrigin) {
      this.setMode(this.mode === "dark" ? "light" : "dark", origin);
    },
    // 雾化过渡：一层新主题底色的半透明帘幕带着背景虚化盖住旧页面，
    // 盖满瞬间提交主题，再散开露出新主题（日→夜、夜→日通用）
    applyWithVeil(mode: ThemeMode, origin?: ThemeOrigin) {
      const commit = () => {
        this.mode = mode;
        this.applyMode(mode);
      };
      const reduceMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;
      if (veilEl || reduceMotion) {
        commit();
        return;
      }

      // 读目标主题的页面底色：临时切 dark 类读取，同步还原，
      // 同一帧内完成不会触发重绘
      const root = document.documentElement;
      const wasDark = root.classList.contains("dark");
      root.classList.toggle("dark", mode === "dark");
      const pageBg =
        getComputedStyle(root).getPropertyValue("--page-bg-color").trim() ||
        (mode === "dark" ? "#0f172a" : "#ffffff");
      root.classList.toggle("dark", wasDark);

      const x = origin?.x ?? window.innerWidth / 2;
      const y = origin?.y ?? window.innerHeight / 2;

      const el = document.createElement("div");
      el.className = "theme-veil";
      el.style.opacity = "0";
      // 半透明的新主题底色：下面的旧页面被虚化后仍清晰可见，形成雾化过渡
      el.style.backgroundColor = `color-mix(in srgb, ${pageBg} 46%, transparent)`;
      // 触发点处掺一点主色光晕，保留"从这里开始变"的暗示
      el.style.backgroundImage = `radial-gradient(circle at ${x}px ${y}px, color-mix(in srgb, var(--el-color-primary) 16%, transparent) 0%, transparent 58%)`;
      document.body.appendChild(el);
      veilEl = el;

      const cleanup = () => {
        if (veilEl === el) veilEl = null;
        el.remove();
      };
      let committed = false;
      const commitOnce = () => {
        if (committed) return;
        committed = true;
        commit();
      };
      let revealing = false;
      const startReveal = () => {
        if (revealing) return;
        revealing = true;
        commitOnce();
        const reveal = el.animate(
          [
            {
              opacity: 1,
              backdropFilter: "blur(16px) saturate(.6)",
            },
            { opacity: 0, backdropFilter: "blur(0px) saturate(1)" },
          ],
          {
            duration: 380,
            easing: "cubic-bezier(.4, 0, .2, 1)",
            fill: "forwards",
          },
        );
        reveal.onfinish = cleanup;
        reveal.oncancel = cleanup;
        // 动画不跑（页面不可见）时也能收尾
        setTimeout(cleanup, 650);
      };
      const cover = el.animate(
        [
          { opacity: 0, backdropFilter: "blur(0px) saturate(1)" },
          {
            opacity: 1,
            backdropFilter: "blur(16px) saturate(.6)",
          },
        ],
        {
          duration: 340,
          easing: "cubic-bezier(.4, 0, .2, 1)",
          fill: "forwards",
        },
      );
      cover.onfinish = startReveal;
      cover.oncancel = cleanup;
      // 页面隐藏时动画时间轴会暂停、onfinish 不触发，定时器兜底保证主题最终切换
      setTimeout(startReveal, 460);
    },
    applyMode(mode: ThemeMode) {
      // 颜色由 main.css 的 :root / html.dark 两套变量提供，
      // 这里只切换 Element Plus 暗色模式所需的 dark 类
      document.documentElement.classList.toggle("dark", mode === "dark");
    },
  },
});
