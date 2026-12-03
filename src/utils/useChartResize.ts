import { onBeforeUnmount, onMounted, type Ref, type ShallowRef } from "vue";
import type * as echarts from "echarts";

export interface ChartResizeOptions {
  delay?: number; // 容器尺寸稳定后多久重绘（ms）
  duration?: number; // 重绘过渡动画时长（ms）
  easing?: string;
  dispose?: boolean; // 卸载时是否自动销毁实例，默认 true
}

// 监听图表容器尺寸变化，防抖后调用 ECharts resize 并带过渡动画
// 卸载时自动断开监听并销毁实例
// 兼容 autofit.js：拖动窗口时会连续改写 #app 尺寸，防抖避免高频 resize 报错
export function useChartResize(
  chartRef: Ref<HTMLElement | null>,
  chartInstance: ShallowRef<echarts.ECharts | null>,
  options: ChartResizeOptions = {},
) {
  const {
    delay = 120,
    duration = 300,
    easing = "cubicOut",
    dispose = true,
  } = options;
  let observer: ResizeObserver | null = null;
  let timer = 0;

  onMounted(() => {
    if (!chartRef.value) return;
    observer = new ResizeObserver(() => {
      clearTimeout(timer);
      timer = window.setTimeout(() => {
        chartInstance.value?.resize({
          animation: { duration, easing: easing as any },
        });
      }, delay);
    });
    observer.observe(chartRef.value);
  });

  onBeforeUnmount(() => {
    clearTimeout(timer);
    observer?.disconnect();
    observer = null;
    if (dispose) {
      chartInstance.value?.dispose();
      chartInstance.value = null;
    }
  });
}
