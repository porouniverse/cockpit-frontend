// src/hooks/useECharts.ts
import { onUnmounted, ref, shallowRef, watch } from "vue";
import * as echarts from "echarts";
import { useThemeStore } from "@/store/theme";

type ChartEventHandlers = Record<
  string,
  (params: echarts.ECElementEvent) => void
>;
// render 参数：直接给 option，或给工厂函数。
// 只有工厂函数会在主题切换时被重新调用，生成带新令牌色的 option
type OptionSource =
  | echarts.EChartsOption
  | (() => echarts.EChartsOption | Promise<echarts.EChartsOption>);

export interface UseEChartsOptions {
  // 每次 setOption 是否整体替换，默认 true，避免旧 option 残留
  notMerge?: boolean;
  // 监听容器尺寸变化自动 resize，默认 true。
  // 用 ResizeObserver 而不是 window.resize：autofit 改写的是 #app 尺寸，
  // 窗口不变但容器变（侧边栏折叠、全屏铺满等）时也能触发
  autoResize?: boolean;
  // 手动调用返回的 resize() 时的过渡动画时长（自动跟随尺寸变化时不走动画）
  resizeDuration?: number;
  // 主题切换时自动重绘（仅当 render 传的是工厂函数），默认 true
  themeReactive?: boolean;
  // 组件卸载时销毁实例，默认 true
  autoDispose?: boolean;
  // 初始化时一次性绑定的事件，如 { click: (params) => {} }
  onEvents?: ChartEventHandlers;
}

export function useECharts(options: UseEChartsOptions = {}) {
  const {
    notMerge = true,
    autoResize = true,
    resizeDuration = 300,
    themeReactive = true,
    autoDispose = true,
    onEvents = {},
  } = options;

  const chartRef = ref<HTMLElement | null>(null);
  const chartInstance = shallowRef<echarts.ECharts | null>(null);

  // 最近一次的 option 来源，主题切换后用它重新生成 option
  let source: OptionSource | null = null;
  let observer: ResizeObserver | null = null;
  let rafId = 0;

  // 手动 resize：走过渡动画，适合按钮类主动触发的场景
  const resize = () => {
    chartInstance.value?.resize({
      animation: { duration: resizeDuration, easing: "cubicOut" as any },
    });
  };

  // 自动跟随容器尺寸：每帧合并 ResizeObserver 回调，resize 不带动画。
  // 容器在动画中逐帧变化时（如侧边栏折叠），图表逐帧贴合，
  // 避免画布停在旧尺寸、动画结束后再"跳"一次的观感
  const watchContainer = () => {
    if (!autoResize || !chartRef.value) return;
    observer = new ResizeObserver(() => {
      if (rafId) return;
      rafId = requestAnimationFrame(() => {
        rafId = 0;
        chartInstance.value?.resize({ animation: { duration: 0 } });
      });
    });
    observer.observe(chartRef.value);
  };

  const ensureInstance = () => {
    if (!chartRef.value) return null;
    if (!chartInstance.value) {
      chartInstance.value = echarts.init(chartRef.value);
      // 事件只在 init 这一次绑定，render 反复调用不会重复挂监听
      for (const [name, handler] of Object.entries(onEvents)) {
        chartInstance.value.on(name, handler);
      }
      watchContainer();
    }
    return chartInstance.value;
  };

  const render = async (input: OptionSource) => {
    source = input;
    const option = typeof input === "function" ? await input() : input;
    ensureInstance()?.setOption(option, { notMerge });
  };

  // 主题令牌（--cpt-*）变了：工厂函数重新取值，页面不需要自己 watch mode
  if (themeReactive) {
    const themeStore = useThemeStore();
    watch(
      () => themeStore.mode,
      () => {
        if (typeof source === "function") render(source);
      },
    );
  }

  onUnmounted(() => {
    if (rafId) cancelAnimationFrame(rafId);
    observer?.disconnect();
    observer = null;
    if (autoDispose) {
      chartInstance.value?.dispose();
      chartInstance.value = null;
    }
  });

  return { chartRef, render, chartInstance, resize };
}
