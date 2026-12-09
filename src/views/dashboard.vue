<script setup lang="ts" name="dashboard">
import countup from "@/components/countup.vue";
import { use, registerMap } from "echarts/core";
import { BarChart, LineChart, PieChart, MapChart } from "echarts/charts";
import {
  GridComponent,
  TooltipComponent,
  LegendComponent,
  TitleComponent,
  VisualMapComponent,
} from "echarts/components";
import { CanvasRenderer } from "echarts/renderers";
import VChart from "vue-echarts";
import { computed, ref } from "vue";
import dayjs from "dayjs";
import {
  User,
  ChatDotRound,
  Goods,
  ShoppingCartFull,
} from "@element-plus/icons-vue";
import FacLayout from "@/components/fac-layout.vue";
import FacCard from "@/components/fac-card.vue";
import { useThemeStore } from "@/store/theme";
import { dashOpt1, dashOpt2, mapOptions } from "./chart/options";
import chinaMap from "@/utils/china";

use([
  CanvasRenderer,
  BarChart,
  GridComponent,
  LineChart,
  PieChart,
  TooltipComponent,
  LegendComponent,
  TitleComponent,
  VisualMapComponent,
  MapChart,
]);
registerMap("china", chinaMap);

const themeStore = useThemeStore();

// 读取主题令牌的当前计算值；依赖 mode，切换日/夜时重新取值
const palette = computed(() => {
  const mode = themeStore.mode;
  const read = (name: string) =>
    getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return {
    dark: mode === "dark",
    strong: read("--cpt-strong"),
    muted: read("--cpt-muted"),
    panel: read("--el-bg-color-overlay") || read("--cpt-panel-bg"),
    border: read("--cpt-border"),
  };
});

const dashChart1 = computed(() => {
  const p = palette.value;
  return {
    ...dashOpt1,
    textStyle: { color: p.muted },
    // 夜间换成更亮的线色，避免深底上发闷
    color: p.dark ? ["#60a5fa", "#fbbf24"] : dashOpt1.color,
    tooltip: {
      ...dashOpt1.tooltip,
      backgroundColor: p.panel,
      borderColor: p.border,
      borderWidth: 1,
      textStyle: { color: p.strong, fontSize: 12 },
      extraCssText:
        "border-radius: 10px; box-shadow: 0 8px 24px rgba(15, 23, 42, 0.16);",
    },
    legend: {
      ...dashOpt1.legend,
      textStyle: { color: p.muted, fontSize: 12 },
    },
    xAxis: {
      ...dashOpt1.xAxis,
      axisLabel: { color: p.muted, fontSize: 11 },
      axisLine: { lineStyle: { color: p.border } },
    },
    yAxis: {
      ...dashOpt1.yAxis,
      axisLabel: { color: p.muted, fontSize: 11 },
      splitLine: { lineStyle: { color: p.border, type: "dashed" } },
    },
    // 悬停时只保留当前系列，另一条自动变淡
    series: dashOpt1.series.map((item) => ({
      ...item,
      emphasis: { focus: "series" },
    })),
  };
});

const dashChart2 = computed(() => {
  const p = palette.value;
  // 中心总数从品类数据求和，改数据时不用再手动同步文案
  const total = dashOpt2.series[0].data
    .reduce((sum, item) => sum + item.value, 0)
    .toLocaleString();
  return {
    ...dashOpt2,
    color: p.dark
      ? ["#7c9cff", "#2dd4bf", "#ff8a80", "#38bdf8", "#34d399"]
      : dashOpt2.color,
    tooltip: {
      ...dashOpt2.tooltip,
      backgroundColor: p.panel,
      borderColor: p.border,
      borderWidth: 1,
      textStyle: { color: p.strong, fontSize: 12 },
      extraCssText:
        "border-radius: 10px; box-shadow: 0 8px 24px rgba(15, 23, 42, 0.16);",
    },
    legend: {
      ...dashOpt2.legend,
      textStyle: { color: p.muted, fontSize: 12 },
    },
    series: dashOpt2.series.map((item, index) => {
      if (index === 0) {
        return {
          ...item,
          itemStyle: {
            ...item.itemStyle,
            borderColor: p.panel,
            borderWidth: 3,
            borderRadius: 8,
          },
          emphasis: {
            scale: true,
            scaleSize: 8,
            itemStyle: {
              shadowBlur: 18,
              shadowColor: p.dark
                ? "rgba(0, 0, 0, 0.55)"
                : "rgba(15, 23, 42, 0.18)",
            },
          },
        };
      }
      // 中心总数那块透明饼：只换文字配色，保留原有的 rich 结构
      return {
        ...item,
        label: {
          ...item.label,
          formatter: () => `{total|${total}}\n{label|总销量}`,
          rich: {
            total: { fontSize: 26, fontWeight: 700, color: p.strong },
            label: { fontSize: 11, color: p.muted, padding: [6, 0, 0, 0] },
          },
        },
      };
    }),
  };
});

const mapChart = computed(() => {
  const p = palette.value;
  return {
    ...mapOptions,
    tooltip: {
      ...mapOptions.tooltip,
      backgroundColor: p.panel,
      borderColor: p.border,
      borderWidth: 1,
      textStyle: { color: p.strong, fontSize: 12 },
      extraCssText:
        "border-radius: 10px; box-shadow: 0 8px 24px rgba(15, 23, 42, 0.16);",
    },
    visualMap: {
      ...mapOptions.visualMap,
      inRange: {
        color: p.dark
          ? ["#17324d", "#3b82f6"]
          : mapOptions.visualMap.inRange.color,
      },
    },
    geo: {
      ...mapOptions.geo,
      itemStyle: {
        areaColor: p.dark ? "#132033" : "#f3f7fd",
        borderColor: p.border,
        borderWidth: 1,
      },
      emphasis: {
        ...mapOptions.geo.emphasis,
        label: {
          show: true,
          color: p.dark ? "#dbeafe" : "#1e3a5f",
          fontSize: 11,
        },
        itemStyle: {
          areaColor: p.dark ? "#1d3557" : "#dbe9ff",
          shadowBlur: 16,
          shadowColor: p.dark
            ? "rgba(96, 165, 250, 0.35)"
            : "rgba(59, 130, 246, 0.25)",
        },
      },
    },
  };
});

const activities = [
  {
    content: "收藏商品",
    description: "xxx收藏了你的商品，就是不买",
    timestamp: "30分钟前",
    color: "#00bcd4",
  },
  {
    content: "用户评价",
    description: "xxx给了某某商品一个差评，吐血啊",
    timestamp: "55分钟前",
    color: "#1ABC9C",
  },
  {
    content: "订单提交",
    description: "xxx提交了订单，快去收钱吧",
    timestamp: "1小时前",
    color: "#3f51b5",
  },
  {
    content: "退款申请",
    description: "xxx申请了仅退款，又要亏钱了",
    timestamp: "15小时前",
    color: "#f44336",
  },
  {
    content: "商品上架",
    description: "运营专员瞒着你上架了一辆飞机",
    timestamp: "1天前",
    color: "#009688",
  },
];

const ranks = [
  { title: "手机", value: 10000, percent: 80, color: "#f25e43" },
  { title: "电脑", value: 8000, percent: 70, color: "#00bcd4" },
  { title: "相机", value: 6000, percent: 60, color: "#64d572" },
  { title: "衣服", value: 5000, percent: 55, color: "#e9a745" },
  { title: "书籍", value: 4000, percent: 50, color: "#009688" },
];

// KPI 卡片配置
const kpis = [
  {
    icon: User,
    label: "用户访问量",
    value: 6666,
    color: "#3b82f6",
    bg: "rgba(59,130,246,0.12)",
    trend: 12.5,
    up: true,
    spark: [12, 16, 14, 20, 18, 26, 30],
  },
  {
    icon: ChatDotRound,
    label: "系统消息",
    value: 168,
    color: "#10b981",
    bg: "rgba(16,185,129,0.12)",
    trend: 8.2,
    up: true,
    spark: [18, 14, 20, 16, 24, 20, 26],
  },
  {
    icon: Goods,
    label: "商品数量",
    value: 8888,
    color: "#f43f5e",
    bg: "rgba(244,63,94,0.12)",
    trend: 3.1,
    up: false,
    spark: [28, 24, 26, 18, 22, 16, 20],
  },
  {
    icon: ShoppingCartFull,
    label: "今日订单量",
    value: 568,
    color: "#f59e0b",
    bg: "rgba(245,158,11,0.12)",
    trend: 5.6,
    up: true,
    spark: [10, 18, 12, 22, 20, 28, 32],
  },
];

// 迷你走势：把数值折成 SVG 坐标（viewBox 0 0 92 36）
const sparkLine = (data: number[]) =>
  data.map((v, i) => `${i * 14 + 4},${34 - v}`).join(" ");
const sparkArea = (data: number[]) => `${sparkLine(data)} 88,36 4,36`;

const today = dayjs().format("YYYY-MM-DD");

// 刷新函数（给 fac-layout 的 refresh 按钮用）
const refreshing = ref(false);
const handleRefresh = async () => {
  refreshing.value = true;
  // 这里模拟重新拉取数据
  await new Promise((r) => setTimeout(r, 800));
  refreshing.value = false;
};
</script>

<template>
  <FacLayout :refresh="handleRefresh">
    <div class="dashboard">
      <!-- 页面头 -->
      <div class="dash-head">
        <div>
          <h2 class="dash-title">运营数据总览</h2>
          <p class="dash-sub">关键指标与业务趋势 · {{ today }}</p>
        </div>
        <span class="live-chip">
          <span class="live-dot"></span>实时监控
        </span>
      </div>

      <!-- KPI 行 -->
      <div class="kpi-grid">
        <FacCard
          v-for="kpi in kpis"
          :key="kpi.label"
          hoverable
          class="kpi-card"
          style="--cpt-card-pad: 0"
        >
          <div class="kpi" :style="{ '--accent': kpi.color }">
            <div class="kpi-head">
              <div
                class="kpi-icon"
                :style="{ background: kpi.bg, color: kpi.color }"
              >
                <el-icon :size="22"><component :is="kpi.icon" /></el-icon>
              </div>
              <span class="kpi-trend" :class="kpi.up ? 'is-up' : 'is-down'">
                {{ kpi.up ? "↑" : "↓" }} {{ Math.abs(kpi.trend) }}%
              </span>
            </div>
            <countup class="kpi-num" :end="kpi.value" />
            <div class="kpi-foot">
              <span class="kpi-label">{{ kpi.label }}</span>
              <svg class="kpi-spark" viewBox="0 0 92 36" aria-hidden="true">
                <polygon
                  :points="sparkArea(kpi.spark)"
                  :fill="kpi.color"
                  opacity="0.12"
                />
                <polyline
                  :points="sparkLine(kpi.spark)"
                  fill="none"
                  :stroke="kpi.color"
                  stroke-width="2"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                />
              </svg>
            </div>
          </div>
        </FacCard>
      </div>

      <!-- 图表行 1：订单动态 + 品类分布 -->
      <div class="chart-grid chart-grid--main">
        <FacCard title="订单动态" class="chart-card chart-card--wide">
          <template #extra>
            <span class="chart-desc">最近一周订单状态，包括成交量和退货量</span>
          </template>
          <v-chart class="chart" :option="dashChart1" />
        </FacCard>
        <FacCard title="品类分布" class="chart-card">
          <template #extra>
            <span class="chart-desc">最近一个月销售商品的品类情况</span>
          </template>
          <v-chart class="chart" :option="dashChart2" />
        </FacCard>
      </div>

      <!-- 图表行 2：时间线 + 渠道统计 + 排行榜 -->
      <div class="chart-grid chart-grid--third">
        <FacCard title="最新动态" class="chart-card">
          <template #extra>
            <span class="chart-desc">销售动态与活动信息</span>
          </template>
          <el-timeline class="timeline">
            <el-timeline-item
              v-for="(activity, index) in activities"
              :key="index"
              :color="activity.color"
            >
              <div class="tl-item">
                <div class="tl-main">
                  <p class="tl-title">{{ activity.content }}</p>
                  <p class="tl-desc">{{ activity.description }}</p>
                </div>
                <span class="tl-time">{{ activity.timestamp }}</span>
              </div>
            </el-timeline-item>
          </el-timeline>
        </FacCard>

        <FacCard title="渠道统计" class="chart-card">
          <template #extra>
            <span class="chart-desc">最近一个月的订单来源</span>
          </template>
          <v-chart class="map-chart" :option="mapChart" />
        </FacCard>

        <FacCard title="热销榜单" class="chart-card">
          <template #extra>
            <span class="chart-desc">Top 5 商品销量排行</span>
          </template>
          <div class="rank-list">
            <div
              class="rank-item"
              v-for="(rank, index) in ranks"
              :key="rank.title"
            >
              <div class="rank-badge" :class="`is-${index + 1}`">
                {{ index + 1 }}
              </div>
              <div class="rank-main">
                <div class="rank-top">
                  <span class="rank-title">{{ rank.title }}</span>
                  <span class="rank-value">
                    销量 <b>{{ rank.value.toLocaleString() }}</b>
                  </span>
                </div>
                <div class="rank-bar">
                  <span
                    class="rank-fill"
                    :style="{
                      width: rank.percent + '%',
                      background: `linear-gradient(90deg, ${rank.color}, ${rank.color}80)`,
                      boxShadow: `0 0 10px -2px ${rank.color}`,
                    }"
                  ></span>
                </div>
              </div>
            </div>
          </div>
        </FacCard>
      </div>
    </div>
  </FacLayout>
</template>

<style scoped>
.dashboard {
  padding: 4px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

/* 页面头 */
.dash-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 2px 4px 0;
}

.dash-title {
  margin: 0;
  font-size: 22px;
  font-weight: 700;
  letter-spacing: 0.5px;
  color: var(--cpt-strong);
}

.dash-sub {
  margin: 6px 0 0;
  font-size: 12px;
  color: var(--cpt-muted);
}

.live-chip {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 6px 14px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 500;
  color: var(--el-color-success);
  background: color-mix(in srgb, var(--el-color-success) 10%, transparent);
  border: 1px solid
    color-mix(in srgb, var(--el-color-success) 25%, transparent);
}

.live-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: var(--el-color-success);
  animation: live-ping 2s cubic-bezier(0, 0, 0.2, 1) infinite;
}

@keyframes live-ping {
  0% {
    box-shadow: 0 0 0 0 color-mix(in srgb, var(--el-color-success) 45%, transparent);
  }
  70%,
  100% {
    box-shadow: 0 0 0 7px transparent;
  }
}

/* KPI */
.kpi-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
}

.kpi {
  position: relative;
  padding: 18px 20px 16px;
  border-radius: 10px;
  overflow: hidden;
}

/* 每张卡自己的主题色微光 */
.kpi::before {
  content: "";
  position: absolute;
  inset: 0;
  background: radial-gradient(
    150px 90px at 100% 0,
    color-mix(in srgb, var(--accent) 14%, transparent),
    transparent 70%
  );
  pointer-events: none;
}

.kpi-head {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.kpi-icon {
  width: 42px;
  height: 42px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  box-shadow: 0 8px 18px -10px
    color-mix(in srgb, var(--accent) 70%, transparent);
}

.kpi-trend {
  font-size: 12px;
  font-weight: 600;
  padding: 3px 8px;
  border-radius: 999px;
  letter-spacing: 0.2px;
  font-variant-numeric: tabular-nums;
}

.is-up {
  color: var(--el-color-success);
  background: color-mix(in srgb, var(--el-color-success) 12%, transparent);
}

.is-down {
  color: var(--el-color-danger);
  background: color-mix(in srgb, var(--el-color-danger) 12%, transparent);
}

.kpi-num {
  position: relative;
  display: block;
  margin-top: 14px;
  font-size: 32px;
  font-weight: 800;
  letter-spacing: -0.5px;
  line-height: 1.1;
  color: var(--cpt-strong);
  font-variant-numeric: tabular-nums;
}

.kpi-foot {
  position: relative;
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 8px;
  margin-top: 6px;
}

.kpi-label {
  font-size: 13px;
  color: var(--cpt-muted);
}

.kpi-spark {
  width: 88px;
  height: 34px;
  flex-shrink: 0;
  margin-bottom: -2px;
}

/* 图表网格 */
.chart-grid {
  display: grid;
  gap: 16px;
}

.chart-grid--main {
  grid-template-columns: 2fr 1fr;
}

.chart-grid--third {
  grid-template-columns: 1fr 1.4fr 1fr;
}

.chart-card {
  min-height: 420px;
}

.chart-card--wide {
  min-height: 440px;
}

.chart {
  width: 100%;
  height: 380px;
}

.map-chart {
  width: 100%;
  height: 360px;
}

.chart-desc {
  font-size: 12px;
  color: var(--cpt-muted);
}

/* 时间线 */
.timeline {
  padding: 6px 0 0;
}

.timeline :deep(.el-timeline-item) {
  padding-bottom: 12px;
}

.timeline :deep(.el-timeline-item__tail) {
  border-left: 1px dashed
    color-mix(in srgb, var(--cpt-border) 85%, transparent);
}

.timeline :deep(.el-timeline-item__node) {
  box-shadow: 0 0 0 4px
    color-mix(in srgb, var(--cpt-border) 30%, transparent);
}

.tl-item {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  padding: 10px 12px;
  margin-left: -6px;
  border-radius: 10px;
  transition:
    background 0.2s ease,
    transform 0.2s ease;
}

.tl-item:hover {
  background: color-mix(in srgb, var(--cpt-border) 30%, transparent);
  transform: translateX(2px);
}

.tl-title {
  margin: 0;
  font-size: 14px;
  font-weight: 600;
  color: var(--cpt-strong);
}

.tl-desc {
  margin: 4px 0 0;
  font-size: 12px;
  color: var(--cpt-muted);
}

.tl-time {
  flex-shrink: 0;
  font-size: 12px;
  color: var(--cpt-muted);
  background: color-mix(in srgb, var(--cpt-border) 35%, transparent);
  padding: 2px 8px;
  border-radius: 999px;
}

/* 排行榜 */
.rank-list {
  padding: 8px 4px;
  display: flex;
  flex-direction: column;
  gap: 18px;
}

.rank-item {
  display: flex;
  align-items: center;
  gap: 12px;
}

.rank-badge {
  width: 30px;
  height: 30px;
  border-radius: 10px;
  font-size: 13px;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  color: var(--cpt-muted);
  background: color-mix(in srgb, var(--cpt-border) 55%, transparent);
  font-variant-numeric: tabular-nums;
}

/* 前三名用金/银/铜渐变 */
.rank-badge.is-1 {
  color: #5a3a00;
  background: linear-gradient(135deg, #f7c948, #e09b16);
  box-shadow: 0 6px 14px -8px rgba(224, 155, 22, 0.9);
}

.rank-badge.is-2 {
  color: #334155;
  background: linear-gradient(135deg, #e6ebf2, #a9b4c4);
  box-shadow: 0 6px 14px -9px rgba(148, 163, 184, 0.9);
}

.rank-badge.is-3 {
  color: #5a2d0c;
  background: linear-gradient(135deg, #f0be93, #c07a3b);
  box-shadow: 0 6px 14px -9px rgba(192, 122, 59, 0.9);
}

.rank-main {
  flex: 1;
  min-width: 0;
}

.rank-top {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  margin-bottom: 8px;
  gap: 8px;
}

.rank-title {
  font-size: 14px;
  font-weight: 600;
  color: var(--cpt-strong);
}

.rank-value {
  font-size: 12px;
  color: var(--cpt-muted);
  font-variant-numeric: tabular-nums;
}

.rank-value b {
  font-size: 13px;
  color: var(--cpt-strong);
}

.rank-bar {
  height: 6px;
  border-radius: 999px;
  background: color-mix(in srgb, var(--cpt-border) 60%, transparent);
  overflow: hidden;
}

.rank-fill {
  display: block;
  height: 100%;
  border-radius: inherit;
  transition: filter 0.2s ease;
}

.rank-item:hover .rank-fill {
  filter: brightness(1.12);
}
</style>
