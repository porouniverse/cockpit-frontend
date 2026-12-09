import type { EChartsOption } from "echarts";
import { useThemeTextColor } from "@/hooks/useThemeTextColor";

const AXIS_DATA = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const SERIES_DATA = [120, 200, 150, 80, 70, 110, 130];

const buildBarOption = (
  data: number[],
  textColor: string,
  isDark: boolean,
): EChartsOption => {
  const splitLine = isDark ? "rgba(255,255,255,0.14)" : "rgba(0,0,0,0.1)";
  const pointerLine = isDark ? "rgba(255,255,255,0.35)" : "rgba(0,0,0,0.25)";

  return {
    textStyle: { color: textColor },
    grid: { left: 8, right: 20, top: 24, bottom: 8, containLabel: true },
    tooltip: {
      trigger: "axis",
      axisPointer: {
        type: "line",
        lineStyle: { color: pointerLine, type: "dashed" },
      },
      backgroundColor: "#101116",
      borderColor: "rgba(255,255,255,0.08)",
      borderWidth: 1,
      padding: [8, 12],
      textStyle: { color: "#ffffff", fontSize: 12 },
      extraCssText:
        "border-radius:8px;box-shadow:0 10px 28px rgba(0,0,0,0.35);",
      formatter: (params: any) => {
        const p = Array.isArray(params) ? params[0] : params;
        return `${p.name}<br/>${p.marker}<b>${p.value}</b>`;
      },
    },
    xAxis: {
      type: "category",
      data: AXIS_DATA,
      axisTick: { show: false },
      axisLine: { show: false },
      axisLabel: { color: textColor, margin: 12 },
    },
    yAxis: {
      type: "value",
      axisLabel: { color: textColor, margin: 12 },
      splitLine: { lineStyle: { color: splitLine, type: "dashed" } },
    },
    series: [
      {
        type: "bar",
        data,
        barWidth: "56%",
        itemStyle: {
          borderRadius: [6, 6, 0, 0],
          color: {
            type: "linear",
            x: 0,
            y: 0,
            x2: 0,
            y2: 1,
            colorStops: [
              { offset: 0, color: "#5b7bff" },
              { offset: 1, color: "#3e5cf0" },
            ],
          },
        },
        emphasis: { itemStyle: { color: "#6a87ff" } },
      },
    ],
  };
};

export const chart = async () => {
  // 每次构建 option 时读取，主题切换后 watch 重新调用才能拿到新颜色
  const { textColor, isDark } = useThemeTextColor();
  const option = buildBarOption(SERIES_DATA, textColor.value, isDark.value);
  const option2 = buildBarOption(SERIES_DATA, textColor.value, isDark.value);
  return { option, option2 };
};
