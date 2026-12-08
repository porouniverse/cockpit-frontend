import type { EChartsOption } from "echarts";

const readCssVar = (name: string, fallback: string) => {
  const value = getComputedStyle(document.documentElement)
    .getPropertyValue(name)
    .trim();
  return value || fallback;
};

// Canvas 读不到 CSS 变量，这里把当前主题令牌解析成具体色值
const getAxisTheme = () => {
  const muted = readCssVar("--cpt-echarts-muted", "#e20000ff");
  const border = readCssVar("--cpt-echarts-muted", "#e4e7ed");
  return {
    textStyle: { color: muted },
    axisLabel: { color: muted },
    axisLine: { lineStyle: { color: border } },
    splitLine: { lineStyle: { color: border } },
  };
};

// 柱子颜色随主题切换：日间用 ECharts 默认蓝，夜间换成更亮的蓝
const getBarColor = () =>
  document.documentElement.classList.contains("dark") ? "#7c9cff" : "#5470c6";

export const chart = async () => {
  const { textStyle, axisLabel, axisLine, splitLine } = getAxisTheme();

  const barColor = getBarColor();
  const option: EChartsOption = {
    textStyle,
    xAxis: {
      type: "category",
      data: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
      axisLabel: axisLabel,
      axisLine,
    },
    yAxis: {
      type: "value",
      axisLabel,
      splitLine,
    },
    series: [
      {
        data: [120, 200, 150, 80, 70, 110, 130],
        type: "bar",
        itemStyle: { color: barColor },
      },
    ],
  };
  console.log("  option----->  ", option);
  const option2: EChartsOption = {
    textStyle,
    xAxis: {
      type: "category",
      data: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
      axisLabel,
      axisLine,
    },
    yAxis: {
      type: "value",
      axisLabel,
      splitLine,
    },
    series: [
      {
        data: [120, 200, 150, 80, 70, 110, 130],
        type: "bar",
        itemStyle: { color: barColor },
      },
    ],
  };
  return { option, option2 };
};
