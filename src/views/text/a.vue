<script setup lang="ts">
import { onMounted, watch } from "vue";
import { chart } from "./mixin/chart";
import { useThemeStore } from "@/store/theme"; //日夜切换
import facLayout from "@/components/fac-layout.vue";
import FacCard from "@/components/fac-card.vue";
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
const refreshing = () => {
  console.log("1  ----->  ", 1);
};
</script>

<template>
  <facLayout :refresh="refreshing">
    <div class="chart-row">
      <!-- 方式一：title 属性 + #extra 放右上角操作 -->
      <fac-card class="chart-card" title="图表一">
        <!-- <template #extra>
          <span class="chart-tip">点击柱子看控制台</span>
        </template> -->
        <div ref="chartRef1" class="charts"></div>
      </fac-card>

      <!-- 方式二：完全自定义标题，并覆盖内边距 -->
      <fac-card class="chart-card" hoverable>
        <template #header>
          <span class="chart-title">图表二（自定义标题）</span>
        </template>
        <div ref="chartRef2" class="charts"></div>
      </fac-card>
      <fac-card> qqwqw <fac-card> qqwqw </fac-card> </fac-card>
    </div>
  </facLayout>
</template>
<style scoped>
.chart-row {
  display: flex;
  gap: 16px;
}

.chart-card {
  width: 30%;
}

.charts {
  width: 100%;
  height: 304px;
  padding: 16px 18px;
}

.chart-tip {
  font-size: 12px;
  color: var(--cpt-muted);
}

.chart-title {
  color: var(--cpt-strong);
  font-weight: 600;
}
</style>
