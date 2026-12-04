<script setup lang="ts">
import * as echarts from "echarts";
import { ref, shallowRef, onMounted } from "vue";
import { chart } from "./mixin/chart";
import { useChartResize } from "@/utils/useChartResize";
import FacDiv from "@/components/fac-div.vue";

const chartRef1 = ref<HTMLDivElement | null>(null);
// 第三方实例用 shallowRef，避免被 Vue 深度代理
const chartInstance1 = shallowRef<echarts.ECharts | null>(null);
const chartRef2 = ref<HTMLDivElement | null>(null);
const chartInstance2 = shallowRef<echarts.ECharts | null>(null);

const getchartdata = async () => {
  const { option, option2 } = await chart();
  chartInstance1.value = echarts.init(chartRef1.value);
  chartInstance1.value.setOption(option);

  chartInstance2.value = echarts.init(chartRef2.value);
  chartInstance2.value.setOption(option2);
};

useChartResize(chartRef1, chartInstance1);
useChartResize(chartRef2, chartInstance2);

onMounted(() => {
  getchartdata();
});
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
}
</style>
