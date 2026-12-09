import type { EChartsOption } from "echarts";
import { useThemeTextColor } from "@/hooks/useThemeTextColor";
console.log(" useThemeTextColor ----->  ", useThemeTextColor().textColor.value);
const usecolor = useThemeTextColor().textColor.value; //x轴，Y轴默认使用此主题颜色

export const chart = async () => {
  const option: EChartsOption = {
    textStyle: { color: usecolor },
    xAxis: {
      type: "category",
      data: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
      axisLabel: { color: usecolor },
      axisLine: { lineStyle: { color: usecolor } },
    },
    yAxis: {
      type: "value",
      axisLabel: { color: usecolor },
      splitLine: { lineStyle: { color: usecolor } },
    },
    series: [
      {
        data: [120, 200, 150, 80, 70, 110, 130],
        type: "bar",
      },
    ],
  };
  const option2: EChartsOption = {
    textStyle: { color: usecolor },
    xAxis: {
      type: "category",
      data: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
      axisLabel: { color: usecolor },
      axisLine: { lineStyle: { color: usecolor } },
    },
    yAxis: {
      type: "value",
      axisLabel: { color: usecolor },
      splitLine: { lineStyle: { color: usecolor } },
    },
    series: [
      {
        data: [120, 200, 150, 80, 70, 110, 130],
        type: "bar",
      },
    ],
  };
  return { option, option2 };
};
