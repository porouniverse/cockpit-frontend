<script setup lang="ts">
import { computed, ref } from "vue";
import facLayout from "@/components/fac-layout.vue";
import FacCard from "@/components/fac-card.vue";
import FacTable from "@/components/module/fac-table.vue";

type Slot = { label: string; value: string; color?: string };

interface Metric {
  title: string;
  value: string;
  den?: string; // 值后的 "/ 60" 类上限，弱化显示
  unit: string;
  color?: string;
  slots: Slot[];
}

const metrics: Metric[] = [
  {
    title: "总任务数",
    value: "42",
    unit: "项",
    slots: [
      { label: "P1", value: "6" },
      { label: "P2", value: "14" },
      { label: "P3", value: "22" },
    ],
  },
  {
    title: "已闭环任务",
    value: "31",
    unit: "项",
    slots: [
      { label: "P1", value: "4" },
      { label: "P2", value: "11" },
      { label: "P3", value: "16" },
    ],
  },
  {
    title: "逾期任务",
    value: "5",
    unit: "项",
    color: "var(--db-red)",
    slots: [
      { label: "P1", value: "2", color: "var(--db-red)" },
      { label: "P2", value: "2", color: "var(--db-red)" },
      { label: "P3", value: "1", color: "var(--db-red)" },
    ],
  },
  {
    title: "平均响应时间",
    value: "18",
    den: "/ 60",
    unit: "min",
    slots: [
      { label: "P1", value: "4/30 min", color: "var(--db-red)" },
      { label: "P2", value: "16/60 min", color: "var(--db-amber)" },
      { label: "P3", value: "35/120 min", color: "var(--db-green)" },
    ],
  },
  {
    title: "平均完成时间",
    value: "9.6",
    den: "/ —",
    unit: "h",
    slots: [
      { label: "P1", value: "2.8/—h", color: "var(--db-green)" },
      { label: "P2", value: "8.4/—h", color: "var(--db-green)" },
      { label: "P3", value: "14.1/—h", color: "var(--db-green)" },
    ],
  },
  {
    title: "运营洞察（未来24H）",
    value: "13",
    unit: "项",
    color: "var(--db-cyan)",
    slots: [
      { label: "P1", value: "2", color: "var(--db-cyan)" },
      { label: "P2", value: "4", color: "var(--db-cyan)" },
      { label: "P3", value: "7", color: "var(--db-cyan)" },
    ],
  },
];

interface Domain {
  idx: string;
  name: string;
  trend: number; // 正数上升、否则下降
  score: number;
  color: string;
  risk: number;
  watch: number;
  ok: number;
  pending: number;
  status: string;
}

const domains: Domain[] = [
  {
    idx: "01",
    name: "设备与资产",
    trend: -2.1,
    score: 65.2,
    color: "var(--db-red)",
    risk: 2,
    watch: 3,
    ok: 7,
    pending: 0,
    status: "风险",
  },
  {
    idx: "02",
    name: "消防与合规",
    trend: 0,
    score: 92,
    color: "var(--db-green)",
    risk: 0,
    watch: 1,
    ok: 10,
    pending: 0,
    status: "达标",
  },
  {
    idx: "03",
    name: "能源与供电",
    trend: 1.1,
    score: 85.3,
    color: "var(--db-amber)",
    risk: 1,
    watch: 3,
    ok: 8,
    pending: 0,
    status: "关注",
  },
  {
    idx: "04",
    name: "生产环境维护",
    trend: -4.2,
    score: 90.5,
    color: "var(--db-green)",
    risk: 0,
    watch: 1,
    ok: 11,
    pending: 0,
    status: "达标",
  },
  {
    idx: "05",
    name: "项目管理",
    trend: -1.2,
    score: 76.8,
    color: "var(--db-amber)",
    risk: 1,
    watch: 2,
    ok: 6,
    pending: 1,
    status: "关注",
  },
  {
    idx: "06",
    name: "建筑与空间",
    trend: 1.5,
    score: 88.2,
    color: "var(--db-green)",
    risk: 0,
    watch: 2,
    ok: 9,
    pending: 0,
    status: "关注",
  },
  {
    idx: "07",
    name: "Cost Control",
    trend: 3.5,
    score: 87.9,
    color: "var(--db-amber)",
    risk: 0,
    watch: 2,
    ok: 8,
    pending: 0,
    status: "关注",
  },
  {
    idx: "08",
    name: "Digital Facility Capability",
    trend: -2.8,
    score: 72.4,
    color: "var(--db-amber)",
    risk: 1,
    watch: 3,
    ok: 5,
    pending: 2,
    status: "关注",
  },
];

interface RiskRow {
  domain: string;
  metric: string;
  current: string;
  target: string;
  status: "风险" | "关注";
  owner: string;
  due: string;
  progress: string;
  task: string;
}

const risks: RiskRow[] = [
  {
    domain: "设备与资产",
    metric: "关键设备可用率",
    current: "94%",
    target: "≥98%",
    status: "风险",
    owner: "Asset Owner",
    due: "2026-12-12",
    progress: "进行中",
    task: "T-26091",
  },
  {
    domain: "能源与供电",
    metric: "供电异常次数",
    current: "3",
    target: "≤1",
    status: "风险",
    owner: "Power Owner",
    due: "2026-12-15",
    progress: "进行中",
    task: "T-26088",
  },
  {
    domain: "项目管理",
    metric: "项目按期交付率",
    current: "82%",
    target: "≥95%",
    status: "关注",
    owner: "Project Owner",
    due: "2026-12-18",
    progress: "待验证",
    task: "T-26060",
  },
  {
    domain: "Digital Facility Capability",
    metric: "IoT覆盖率",
    current: "65%",
    target: "≥90%",
    status: "风险",
    owner: "Digital Owner",
    due: "2026-12-20",
    progress: "进行中",
    task: "T-26031",
  },
];

const riskDomain = ref("all");
const riskLevel = ref("red-yellow");
const filteredRisks = computed(() =>
  risks.filter((row) => {
    const domainOk =
      riskDomain.value === "all" || row.domain === riskDomain.value;
    const levelOk =
      riskLevel.value === "red-yellow" ||
      (riskLevel.value === "red" && row.status === "风险") ||
      (riskLevel.value === "yellow" && row.status === "关注");
    return domainOk && levelOk;
  }),
);

const statusClass = (status: string) =>
  status === "风险" ? "tone-red" : "tone-amber";
</script>

<template>
  <facLayout>
    <div class="db">
      <!-- 顶部：综合得分 + 6 张指标卡 -->
      <div class="db-top">
        <fac-card class="score-card">
          <div class="score-card__main">
            <div class="score-card__num">78.5</div>
            <div class="score-card__caption">L0 综合得分 · 黄灯 · 关注</div>
            <div class="score-card__trend">
              <span class="trend-up">↑</span> 较上周期 +1.8
            </div>
          </div>
          <div class="score-card__divider"></div>
          <div class="score-card__stats">
            <div class="score-card__stat">
              <b class="tone-red">1</b>
              <span>风险领域</span>
            </div>
            <div class="score-card__stat">
              <b class="tone-amber">5</b>
              <span>关注领域</span>
            </div>
            <div class="score-card__stat">
              <b class="tone-green">2</b>
              <span>达标领域</span>
            </div>
          </div>
        </fac-card>

        <div class="metric-grid">
          <fac-card v-for="m in metrics" :key="m.title" class="metric-card">
            <div class="metric-card__inner">
              <div class="metric-card__head">
                <span class="metric-card__title">{{ m.title }}</span>
                <el-icon class="metric-card__arrow"><ArrowRight /></el-icon>
              </div>
              <div class="metric-card__value" :style="{ color: m.color }">
                {{ m.value
                }}<span v-if="m.den" class="metric-card__den">{{ m.den }}</span>
                <span class="metric-card__unit">{{ m.unit }}</span>
              </div>
              <div class="metric-card__slots">
                <div v-for="s in m.slots" :key="s.label" class="metric-slot">
                  <span class="metric-slot__label">{{ s.label }}</span>
                  <span
                    class="metric-slot__value"
                    :style="{ color: s.color }"
                    >{{ s.value }}</span
                  >
                </div>
              </div>
            </div>
          </fac-card>
        </div>
      </div>

      <!-- 八大运营领域 -->
      <div class="section-head">
        <h2 class="section-head__title">八大运营领域</h2>
        <span class="section-head__hint">点击卡片进入独立专业驾驶舱</span>
      </div>

      <div class="domain-grid">
        <fac-card
          v-for="d in domains"
          :key="d.idx"
          hoverable
          class="domain-card"
        >
          <div class="domain-card__inner">
            <div class="domain-card__top">
              <span class="domain-card__idx">{{ d.idx }}</span>
              <span class="domain-card__trend">
                较上周期 {{ d.trend > 0 ? "↑" : "↓" }}
                {{ Math.abs(d.trend).toFixed(1) }}
              </span>
            </div>
            <div class="domain-card__name">{{ d.name }}</div>
            <div class="domain-card__row">
              <span class="domain-card__score" :style="{ color: d.color }">
                {{ d.score }}<span class="domain-card__den">/ 100</span>
              </span>
              <div class="domain-card__stats">
                <span>
                  <b :class="{ 'tone-red': d.risk > 0 }">{{ d.risk }}</b> 风险 ·
                  <b :class="{ 'tone-amber': d.watch > 0 }">{{ d.watch }}</b>
                  关注
                </span>
                <span>
                  <b :class="{ 'tone-green': d.ok > 0 }">{{ d.ok }}</b> 达标 ·
                  {{ d.pending }} 待评估
                </span>
              </div>
            </div>
            <div class="domain-card__bar">
              <i :style="{ width: d.score + '%', background: d.color }"></i>
            </div>
            <div class="domain-card__foot">
              <span>健康状态</span>
              <span :style="{ color: d.color }">{{ d.status }}</span>
            </div>
          </div>
        </fac-card>
      </div>

      <!-- 重点风险与改进跟进 -->
      <div class="section-head">
        <h2 class="section-head__title">重点风险与改进跟进</h2>
        <span class="section-head__hint"
          >来自八大领域底层KPI；风险关闭与任务关闭独立</span
        >
      </div>

      <fac-card>
        <div class="risk-card__filters">
          <el-select v-model="riskDomain" class="risk-filter">
            <el-option label="全部领域" value="all" />
            <el-option
              v-for="d in domains"
              :key="d.idx"
              :label="d.name"
              :value="d.name"
            />
          </el-select>
          <el-select v-model="riskLevel" class="risk-filter">
            <el-option label="红灯及黄灯" value="red-yellow" />
            <el-option label="仅红灯" value="red" />
            <el-option label="仅黄灯" value="yellow" />
          </el-select>
        </div>
        <div class="risk-card__table">
          <fac-table :data="filteredRisks">
            <el-table-column
              prop="domain"
              label="八大运营领域"
              min-width="170"
            />
            <el-table-column prop="metric" label="风险指标" min-width="160" />
            <el-table-column label="当前 / 目标" min-width="110">
              <template #default="{ row }">
                {{ row.current }} / {{ row.target }}
              </template>
            </el-table-column>
            <el-table-column label="状态" width="80">
              <template #default="{ row }">
                <span :class="statusClass(row.status)">{{ row.status }}</span>
              </template>
            </el-table-column>
            <el-table-column prop="owner" label="负责人" min-width="110" />
            <el-table-column prop="due" label="计划完成" min-width="110" />
            <el-table-column prop="progress" label="进展" width="90" />
            <el-table-column label="关联任务" width="120">
              <template #default="{ row }">
                <span class="risk-task">{{ row.task }}<i>›</i></span>
              </template>
            </el-table-column>
          </fac-table>
        </div>
      </fac-card>
    </div>
  </facLayout>
</template>

<style scoped>
.db {
  /* 截图配色：红 / 黄 / 绿 / 青 */
  --db-red: #ff4d6d;
  --db-amber: #f2b544;
  --db-green: #2ee6a8;
  --db-cyan: #2fd4e8;
  display: flex;
  flex-direction: column;
  gap: 14px;
  font-variant-numeric: tabular-nums;
}

.tone-red {
  color: var(--db-red);
}
.tone-amber {
  color: var(--db-amber);
}
.tone-green {
  color: var(--db-green);
}

/* ============ 顶部 ============ */
.db-top {
  display: grid;
  grid-template-columns: 300px minmax(0, 1fr);
  gap: 14px;
  align-items: stretch;
}

/* 综合得分卡 */
.score-card {
  border-color: color-mix(in srgb, var(--db-amber) 40%, var(--cpt-border));
}

.score-card :deep(.fac-card__body) {
  display: flex;
  flex-direction: column;
}

.score-card__main {
  flex: 1;
  padding: 18px 20px 14px;
}

.score-card__num {
  font-size: 44px;
  font-weight: 700;
  line-height: 1;
  letter-spacing: 1px;
  color: var(--db-amber);
}

.score-card__caption {
  margin-top: 10px;
  font-size: 13px;
  color: var(--cpt-strong);
}

.score-card__trend {
  margin-top: 10px;
  font-size: 12px;
  color: var(--cpt-muted);
}

.trend-up {
  color: var(--db-green);
  font-weight: 600;
}

.score-card__divider {
  height: 1px;
  margin: 0 20px;
  background: color-mix(in srgb, var(--cpt-border) 70%, transparent);
}

.score-card__stats {
  display: flex;
  justify-content: space-around;
  padding: 14px 10px 16px;
}

.score-card__stat {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
}

.score-card__stat b {
  font-size: 22px;
  font-weight: 700;
  line-height: 1;
}

.score-card__stat span {
  font-size: 12px;
  color: var(--cpt-muted);
}

/* 指标卡网格 */
.metric-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  grid-template-rows: 1fr 1fr;
  gap: 14px;
}

.metric-card__inner {
  display: flex;
  flex-direction: column;
  height: 100%;
  padding: 14px 16px 12px;
  box-sizing: border-box;
}

.metric-card__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.metric-card__title {
  font-size: 13px;
  color: var(--cpt-strong);
}

.metric-card__arrow {
  color: var(--cpt-muted);
  font-size: 13px;
}

.metric-card__value {
  margin-top: 8px;
  font-size: 26px;
  font-weight: 700;
  line-height: 1.1;
  color: var(--cpt-strong);
}

.metric-card__den {
  margin-left: 4px;
  font-size: 18px;
  font-weight: 600;
  opacity: 0.8;
}

.metric-card__unit {
  margin-left: 6px;
  font-size: 13px;
  font-weight: 500;
  color: var(--cpt-muted);
}

.metric-card__slots {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 8px;
  margin-top: auto;
  padding-top: 12px;
}

.metric-slot {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 6px 10px;
  border-radius: 6px;
  background: var(--cpt-placeholder-bg);
  border: 1px solid color-mix(in srgb, var(--cpt-border) 55%, transparent);
}

.metric-slot__label {
  font-size: 11px;
  color: var(--cpt-muted);
}

.metric-slot__value {
  font-size: 13px;
  font-weight: 600;
  white-space: nowrap;
  color: var(--cpt-strong);
}

/* ============ 运营领域 ============ */
.section-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  margin-top: 10px;
}

.section-head__title {
  margin: 0;
  font-size: 18px;
  font-weight: 700;
  color: var(--cpt-strong);
}

.section-head__hint {
  font-size: 12px;
  color: var(--cpt-muted);
}

.domain-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 14px;
}

.domain-card {
  cursor: pointer;
}

.domain-card__inner {
  padding: 14px 16px 18px;
}

.domain-card__top {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.domain-card__idx {
  font-size: 12px;
  color: var(--cpt-muted);
  letter-spacing: 1px;
}

.domain-card__trend {
  font-size: 11px;
  color: var(--cpt-muted);
}

.domain-card__name {
  margin-top: 8px;
  font-size: 15px;
  font-weight: 600;
  color: var(--cpt-strong);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.domain-card__row {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 8px;
  margin-top: 10px;
}

.domain-card__score {
  font-size: 28px;
  font-weight: 700;
  line-height: 1;
}

.domain-card__den {
  margin-left: 4px;
  font-size: 13px;
  font-weight: 500;
  color: var(--cpt-muted);
}

.domain-card__stats {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 13px;
  font-size: 13px;
  /* color: var(--cpt-muted); */
  white-space: nowrap;
}

.domain-card__stats b {
  font-weight: 600;
}

/* 进度条：底层带刻度纹理，上层为得分色条 */
.domain-card__bar {
  position: relative;
  height: 4px;
  margin-top: 14px;
  border-radius: 2px;
  overflow: hidden;
  background:
    repeating-linear-gradient(
      90deg,
      color-mix(in srgb, var(--cpt-border) 90%, transparent) 0 1px,
      transparent 1px 10%
    ),
    color-mix(in srgb, var(--cpt-placeholder-bg) 80%, var(--cpt-border));
}

.domain-card__bar i {
  position: absolute;
  inset: 0 auto 0 0;
  border-radius: 2px;
}

.domain-card__foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 10px;
  font-size: 12px;
  color: var(--cpt-muted);
}

/* ============ 重点风险与改进跟进 ============ */
.risk-card__filters {
  display: flex;
  gap: 10px;
  padding: 12px 16px;
}

.risk-filter {
  width: 170px;
}

.risk-task {
  display: inline-flex;
  align-items: center;
  gap: 2px;
  color: var(--cpt-strong);
  cursor: pointer;
  transition: color 0.2s ease;
}

.risk-task i {
  font-style: normal;
  color: var(--cpt-muted);
}

.risk-task:hover {
  color: var(--el-color-primary);
}
</style>
