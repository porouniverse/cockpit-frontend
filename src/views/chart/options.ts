import { graphic } from "echarts/core";
import { useThemeTextColor } from "@/hooks/useThemeTextColor";

// x 轴、y 轴、刻度文字、分割线统一使用此主题颜色
const usecolor = useThemeTextColor().textColor.value;

export const barOptions = {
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
  tooltip: {
    trigger: "axis",
    axisPointer: {
      type: "shadow",
    },
  },
  color: ["#3b82f6", "#f59e0b"],
  series: [
    {
      data: [120, 200, 150, 80, 70, 110, 130],
      type: "bar",
    },
    {
      data: [180, 230, 190, 120, 110, 230, 235],
      type: "bar",
    },
  ],
};

export const lineOptions = {
  tooltip: {
    trigger: "axis",
  },
  grid: {
    left: "3%",
    right: "4%",
    bottom: "3%",
    containLabel: true,
  },
  xAxis: {
    type: "category",
    boundaryGap: false,
    data: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
    axisLabel: { color: usecolor },
    axisLine: { lineStyle: { color: usecolor } },
  },
  yAxis: {
    type: "value",
    axisLabel: { color: usecolor },
    splitLine: { lineStyle: { color: usecolor } },
  },
  color: ["#3b82f6", "#f59e0b"],
  textStyle: { color: usecolor },
  series: [
    {
      name: "Email",
      type: "line",
      stack: "Total",
      areaStyle: {},
      smooth: true,
      data: [120, 132, 101, 134, 90, 230, 210],
    },
    {
      name: "Union Ads",
      type: "line",
      stack: "Total",
      areaStyle: {},
      smooth: true,
      data: [220, 182, 191, 234, 290, 330, 310],
    },
  ],
};

export const pieOptions = {
  title: {
    text: "Referer of a Website",
    subtext: "Fake Data",
    left: "center",
  },
  tooltip: {
    trigger: "item",
  },
  legend: {
    orient: "vertical",
    left: "left",
  },
  series: [
    {
      name: "Access From",
      type: "pie",
      radius: "50%",
      data: [
        { value: 1048, name: "Search Engine" },
        { value: 735, name: "Direct" },
        { value: 580, name: "Email" },
        { value: 484, name: "Union Ads" },
        { value: 300, name: "Video Ads" },
      ],
      emphasis: {
        itemStyle: {
          shadowBlur: 10,
          shadowOffsetX: 0,
          shadowColor: "rgba(0, 0, 0, 0.5)",
        },
      },
    },
  ],
};

export const wordOptions = {
  series: [
    {
      type: "wordCloud",
      rotationRange: [0, 0],
      autoSize: {
        enable: true,
        minSize: 14,
      },
      textStyle: {
        fontFamily: "微软雅黑,sans-serif",
        color: function () {
          return (
            "rgb(" +
            [
              Math.round(Math.random() * 160),
              Math.round(Math.random() * 160),
              Math.round(Math.random() * 160),
            ].join(",") +
            ")"
          );
        },
      },
      data: [
        {
          name: "Vue",
          value: 10000,
        },
        {
          name: "React",
          value: 9000,
        },
        {
          name: "图表",
          value: 4000,
        },
        {
          name: "产品",
          value: 7000,
        },
        {
          name: "vue-manage-system",
          value: 2000,
        },
        {
          name: "element-plus",
          value: 6000,
        },
        {
          name: "管理系统",
          value: 5000,
        },
        {
          name: "前端",
          value: 4000,
        },
        {
          name: "测试",
          value: 3000,
        },
        {
          name: "后端",
          value: 8000,
        },
        {
          name: "软件开发",
          value: 6000,
        },
        {
          name: "程序员",
          value: 4000,
        },
      ],
    },
  ],
};

export const ringOptions = {
  tooltip: {
    trigger: "item",
  },
  legend: {
    top: "5%",
    left: "center",
  },

  series: [
    {
      name: "Access From",
      type: "pie",
      radius: ["40%", "70%"],
      avoidLabelOverlap: false,
      itemStyle: {
        borderRadius: 10,
        borderColor: "#fff",
        borderWidth: 2,
      },
      label: {
        show: false,
        position: "center",
      },
      emphasis: {
        label: {
          show: true,
          fontSize: 40,
          fontWeight: "bold",
        },
      },
      labelLine: {
        show: false,
      },
      data: [
        { value: 1048, name: "Search Engine" },
        { value: 735, name: "Direct" },
        { value: 580, name: "Email" },
        { value: 484, name: "Union Ads" },
        { value: 300, name: "Video Ads" },
      ],
    },
  ],
};

export const dashOpt1 = {
  textStyle: { color: usecolor },
  tooltip: {
    trigger: "axis",
    backgroundColor: "rgba(20, 24, 38, 0.92)",
    borderWidth: 0,
    textStyle: { color: "#e2e8f0", fontSize: 12 },
    axisPointer: {
      type: "line",
      lineStyle: { color: "rgba(148, 163, 184, 0.4)", type: "dashed" },
    },
  },
  legend: {
    top: 0,
    right: 10,
    itemWidth: 14,
    itemHeight: 4,
    icon: "rect",
    textStyle: { color: usecolor, fontSize: 12 },
  },
  grid: {
    top: 40,
    left: 16,
    right: 16,
    bottom: 10,
    containLabel: true,
  },
  xAxis: {
    type: "category",
    boundaryGap: false,
    data: ["周一", "周二", "周三", "周四", "周五", "周六", "周日"],
    axisTick: { show: false },
    axisLine: { lineStyle: { color: usecolor } },
    axisLabel: { color: usecolor, fontSize: 11 },
  },
  yAxis: {
    type: "value",
    splitNumber: 4,
    axisLabel: { color: usecolor, fontSize: 11 },
    splitLine: { lineStyle: { color: usecolor } },
  },
  color: ["#3b82f6", "#f59e0b"],
  series: [
    {
      name: "订单成交量",
      type: "line",
      smooth: true,
      symbol: "circle",
      symbolSize: 6,
      showSymbol: false,
      data: [120, 132, 301, 134, 90, 230, 210],
      lineStyle: { width: 2.5 },
      itemStyle: { borderWidth: 2 },
      areaStyle: {
        color: new graphic.LinearGradient(0, 0, 0, 1, [
          { offset: 0, color: "rgba(59, 130, 246, 0.35)" },
          { offset: 1, color: "rgba(59, 130, 246, 0.02)" },
        ]),
      },
    },
    {
      name: "订单退货量",
      type: "line",
      smooth: true,
      symbol: "circle",
      symbolSize: 6,
      showSymbol: false,
      data: [220, 122, 191, 234, 190, 130, 310],
      lineStyle: { width: 2.5 },
      itemStyle: { borderWidth: 2 },
      areaStyle: {
        color: new graphic.LinearGradient(0, 0, 0, 1, [
          { offset: 0, color: "rgba(245, 158, 11, 0.25)" },
          { offset: 1, color: "rgba(245, 158, 11, 0.02)" },
        ]),
      },
    },
  ],
};

export const dashOpt2 = {
  textStyle: { color: usecolor },
  tooltip: {
    trigger: "item",
    backgroundColor: "rgba(20, 24, 38, 0.92)",
    borderWidth: 0,
    textStyle: { color: "#e2e8f0", fontSize: 12 },
    formatter: "{b}: {c} ({d}%)",
  },
  legend: {
    bottom: 0,
    left: "center",
    itemWidth: 10,
    itemHeight: 10,
    icon: "circle",
    textStyle: { color: usecolor, fontSize: 12 },
  },
  color: ["#3b82f6", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6"],
  series: [
    {
      name: "品类分布",
      type: "pie",
      radius: ["52%", "74%"],
      center: ["50%", "44%"],
      avoidLabelOverlap: false,
      itemStyle: {
        borderRadius: 6,
        borderColor: "rgba(20, 24, 38, 0.9)",
        borderWidth: 3,
      },
      label: { show: false },
      emphasis: {
        scale: true,
        scaleSize: 8,
        label: { show: false },
      },
      data: [
        { value: 1048, name: "数码" },
        { value: 735, name: "食品" },
        { value: 580, name: "母婴" },
        { value: 484, name: "家电" },
        { value: 300, name: "运动" },
      ],
    },
    // 中心空白处显示总数
    {
      type: "pie",
      radius: ["0%", "40%"],
      center: ["50%", "44%"],
      silent: true,
      label: {
        show: true,
        position: "center",
        formatter: () => `{total|3147}\n{label|总销量}`,
        rich: {
          total: { fontSize: 22, fontWeight: 700, color: "#f1f5f9" },
          label: { fontSize: 11, color: "#64748b", padding: [6, 0, 0, 0] },
        },
      },
      data: [{ value: 1, itemStyle: { color: "transparent" } }],
    },
  ],
};

export const mapOptions = {
  textStyle: { color: usecolor },
  tooltip: {
    trigger: "item",
    backgroundColor: "rgba(20, 24, 38, 0.92)",
    borderWidth: 0,
    textStyle: { color: "#e2e8f0", fontSize: 12 },
  },
  geo: {
    map: "china",
    roam: false,
    zoom: 1.02,
    label: { show: false },
    itemStyle: {
      areaColor: "rgba(59, 130, 246, 0.06)",
      borderColor: "rgba(96, 165, 250, 0.35)",
      borderWidth: 1,
    },
    emphasis: {
      label: { show: false },
      itemStyle: { areaColor: "rgba(59, 130, 246, 0.25)" },
    },
  },
  visualMap: {
    show: false,
    min: 0,
    max: 100,
    realtime: false,
    calculable: false,
    inRange: {
      color: ["#1e3a5f", "#2563eb", "#60a5fa", "#93c5fd"],
    },
  },
  series: [
    {
      geoIndex: 0,
      name: "地域分布",
      type: "map",
      coordinateSystem: "geo",
      map: "china",
      data: [
        { name: "北京", value: 100 },
        { name: "上海", value: 100 },
        { name: "广东", value: 100 },
        { name: "浙江", value: 90 },
        { name: "江西", value: 80 },
        { name: "山东", value: 70 },
        { name: "广西", value: 60 },
        { name: "河南", value: 50 },
        { name: "青海", value: 70 },
        { name: "黑龙江", value: 20 },
        { name: "新疆", value: 20 },
        { name: "云南", value: 20 },
        { name: "甘肃", value: 20 },
      ],
    },
  ],
};
