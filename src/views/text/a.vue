<script setup lang="ts">
import { onMounted, watch } from "vue";
import { chart } from "./mixin/chart";
import { useThemeStore } from "@/store/theme"; //日夜切换
import FacDiv from "@/components/fac-div.vue";
import { useECharts } from "@/hooks/useECharts";
const themeStore = useThemeStore();

// const chartRef1 = ref<HTMLDivElement | null>(null);
// // 第三方实例用 shallowRef，避免被 Vue 深度代理
// const chartInstance1 = shallowRef<echarts.ECharts | null>(null);
// const chartRef2 = ref<HTMLDivElement | null>(null);
// const chartInstance2 = shallowRef<echarts.ECharts | null>(null);

// const getchartdata = async () => {
//   const { option, option2 } = await chart();
//   if (!chartInstance1.value) {
//     chartInstance1.value = echarts.init(chartRef1.value);
//   }
//   chartInstance1.value.setOption(option, { notMerge: true });

//   if (!chartInstance2.value) {
//     chartInstance2.value = echarts.init(chartRef2.value);
//   }
//   chartInstance2.value.setOption(option2, { notMerge: true });
// };

// // 切换日/夜后重新取令牌色并重绘，图表实例不销毁
// useChartResize(chartRef1, chartInstance1);
// useChartResize(chartRef2, chartInstance2);

// watch(
//   () => themeStore.mode,
//   () => getchartdata(),
// );
// onMounted(() => {
//   getchartdata();
// });

const { chartRef: chartRef1, render: render1 } = useECharts({
  onEvents: {
    click: (params) => {
      console.log(
        "图1点击:",
        params.seriesName,
        params.name,
        params.value,
        params.dataIndex,
      );
    },
  },
});
const { chartRef: chartRef2, render: render2 } = useECharts({
  onEvents: {
    click: (params) => {
      console.log(
        "图2点击:",
        params.seriesName,
        params.name,
        params.value,
        params.dataIndex,
      );
    },
  },
});
const getchartdata = async () => {
  const { option, option2 } = await chart();
  render1(option);
  render2(option2);
};

watch(
  () => themeStore.mode,
  () => getchartdata(),
);
onMounted(() => getchartdata());
</script>

<template>
  <fac-div>
    <div style="display: flex">
      <div ref="chartRef1" class="charts"></div>
      <div ref="chartRef2" class="charts"></div>
    </div>
  </fac-div>
</template>
<style scoped>
.charts {
  width: 30%;
  height: 304px;
  background: var(--cpt-panel-bg);
}
</style>
