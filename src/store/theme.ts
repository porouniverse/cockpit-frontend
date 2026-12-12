import { defineStore } from "pinia";
import { nextTick } from "vue";

export type ThemeMode = "light" | "dark";

// 主题切换动画的圆心（点击/开关的位置），不传则从屏幕中心扩散
export interface ThemeOrigin {
  x: number;
  y: number;
}

// View Transition API 的本地结构化声明：当前工程 tsconfig 的 lib 是 ["ESNext","DOM"]，
// 旧版 TypeScript 的 lib.dom 里没有 Document.startViewTransition，直接调用会 TS2339。
// 这里只声明用到的最小面，既能在旧 lib 下编译，也不与新版 lib 的内置类型冲突。
interface ViewTransitionLike {
  readonly finished: Promise<void>;
  readonly ready: Promise<void>;
  readonly updateCallbackDone: Promise<void>;
  skipTransition(): void;
}
type StartViewTransitionFn = (
  callback: () => void | Promise<void>,
) => ViewTransitionLike;

// 正在播放的过渡帘幕；播放期间再次切换则直接切主题
let veilEl: HTMLElement | null = null;
// 正在播放的羽化擦除（View Transition）；播放期间再次切换则直接切主题
let vtRunning = false;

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
      this.applyWithTransition(mode, origin);
    },
    toggleMode(origin?: ThemeOrigin) {
      this.setMode(this.mode === "dark" ? "light" : "dark", origin);
    },
    // 羽化擦除：浏览器给切换前后各拍一张快照，新快照用一条带羽化边的
    // 渐变 mask 从触发点一侧扫入（样式见 main.css 的 ::view-transition-*）。
    // 不支持 View Transition 的浏览器退回下面的帘幕方案
    applyWithTransition(mode: ThemeMode, origin?: ThemeOrigin) {
      const commit = () => {
        this.mode = mode;
        this.applyMode(mode);
      };
      const doc = document as Document & {
        startViewTransition?: StartViewTransitionFn;
      };
      const startViewTransition =
        typeof doc.startViewTransition === "function"
          ? doc.startViewTransition.bind(doc)
          : undefined;
      if (!startViewTransition) {
        this.applyWithVeil(mode, origin);
        return;
      }
      const reduceMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;
      // 页面不可见时不启动过渡：快照拍不出内容，且 finished 可能迟迟不 resolve
      if (reduceMotion || vtRunning || document.visibilityState === "hidden") {
        commit();
        return;
      }

      // 擦除方向：点击在左半屏从左往右扫，在右半屏从右往左扫
      const x = origin?.x ?? window.innerWidth / 2;
      document.documentElement.style.setProperty(
        "--theme-wipe-angle",
        x > window.innerWidth / 2 ? "260deg" : "100deg",
      );

      vtRunning = true;
      const transition = startViewTransition(async () => {
        commit();
        // 等图表把新令牌色重绘进「新快照」，比整页 remount 轻
        await nextTick();
      });
      const release = () => {
        vtRunning = false;
      };
      transition.finished.then(release, release);
      // 过渡被浏览器丢弃（切后台、全屏切换打断）时 finished 可能不 resolve，兜底释放
      setTimeout(release, 1000);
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
