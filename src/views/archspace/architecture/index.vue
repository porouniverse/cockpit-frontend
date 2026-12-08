<script setup lang="ts">
const inspectionData = [
  {
    item: "结构梁柱巡检",
    cycle: "月度",
    status: "正常",
    statusType: "green",
    score: 100,
    standard: "正常=100；异常跟进/待更新=70；逾期=40；未检=0",
  },
  {
    item: "墙体沉降观测",
    cycle: "季度",
    status: "异常跟进",
    statusType: "orange",
    score: 70,
    standard: "正常=100；异常跟进/待更新=70；逾期=40；未检=0",
  },
  {
    item: "裂缝宽度复测",
    cycle: "月度",
    status: "正常",
    statusType: "green",
    score: 100,
    standard: "正常=100；异常跟进/待更新=70；逾期=40；未检=0",
  },
];

const issueData = [
  {
    id: "01",
    owner: "欧阳运生",
    desc: "MP B01屋面天沟堵塞，暴雨时存在溢流风险",
    solution: "清理淤积物，加装落叶隔离网并纳入雨季周检",
    startedAt: "2026-12-01 09:20",
    finishedAt: "2026-12-01 16:40",
    status: "已完成",
    statusType: "green",
    note: "P1 | 已关闭",
    noteType: "green",
  },
  {
    id: "02",
    owner: "张锦辉",
    desc: "E&E 地下管道局部渗水",
    solution: "定位漏点，更换接头并进行24小时保压测试",
    startedAt: "2026-12-02 14:10",
    finishedAt: "2026-12-04 11:30",
    status: "已完成",
    statusType: "green",
    note: "P2 | 已关闭",
    noteType: "green",
  },
  {
    id: "03",
    owner: "张志三",
    desc: "DYF 西侧墙体出现细微裂缝",
    solution: "设置裂缝标尺，每周记录宽度并安排结构复核",
    startedAt: "2026-12-03 10:05",
    finishedAt: "—",
    status: "处理中",
    statusType: "orange",
    note: "P2 | 跟进中",
    noteType: "orange",
  },
  {
    id: "04",
    owner: "陶玉靖",
    desc: "MP 防雷检测报告即将到期",
    solution: "联系第三方检测机构完成年度检测并归档报告",
    startedAt: "2026-12-04 08:45",
    finishedAt: "—",
    status: "已逾期",
    statusType: "red",
    note: "P3 | 待完成",
    noteType: "orange",
  },
  {
    id: "05",
    owner: "庄少卫",
    desc: "E&E 二层吊顶板松动",
    solution: "封锁下方区域，更换固定件并复查相邻吊顶",
    startedAt: "2026-12-05 13:15",
    finishedAt: "2026-12-05 17:20",
    status: "已完成",
    statusType: "green",
    note: "P1 | 已关闭",
    noteType: "green",
  },
  {
    id: "06",
    owner: "刘健",
    desc: "DYF 东门地面局部破损",
    solution: "切割破损区域，环氧砂浆修补并设置养护围挡",
    startedAt: "2026-12-06 09:00",
    finishedAt: "—",
    status: "处理中",
    statusType: "orange",
    note: "P3 | 处理中",
    noteType: "orange",
  },
];
const loadList = () => {
  console.log("加载数据");
};
</script>

<template>
  <fac-div :refresh="loadList">
    <div class="dash">
      <!-- 顶部标题栏 -->
      <div class="dash-header">
        <div>
          <h1 class="dash-title">建筑管理驾驶舱</h1>
          <p class="dash-subtitle">
            建筑状态、巡检任务、异常闭环与责任人绩效一体化总览
          </p>
        </div>
        <div class="dash-tabs">
          <button class="dash-tab dash-tab--active">全厂总览</button>
          <button class="dash-tab">MP</button>
          <button class="dash-tab">E&E</button>
          <button class="dash-tab">DYF</button>
        </div>
      </div>

      <!-- KPI 卡片 -->
      <div class="kpi-row">
        <div class="kpi-card">
          <div class="kpi-label">建筑状态得分</div>
          <div class="kpi-value kpi-value--orange">87.6</div>
          <div class="kpi-desc">专业模块加权汇总 | 状态：良好</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">异常完成率</div>
          <div class="kpi-value kpi-value--strong">78%</div>
          <div class="kpi-desc">关闭 18 / 异常 23</div>
          <div class="kpi-tags">
            <span class="kpi-tag kpi-tag--red">P1 3/4</span>
            <span class="kpi-tag kpi-tag--orange">P2 7/9</span>
            <span class="kpi-tag kpi-tag--green">P3 8/10</span>
          </div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">点检完成率</div>
          <div class="kpi-value kpi-value--strong">92%</div>
          <div class="kpi-desc">完成 116 / 应检 126</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">逾期任务</div>
          <div class="kpi-value kpi-value--orange">3</div>
          <div class="kpi-desc">最长逾期 5 天</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">当月平均响应时长</div>
          <div class="kpi-value kpi-value--blue">1.8h</div>
          <div class="kpi-desc">目标 ≤ 2 小时 | 较上月下降 0.4h</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">当月平均关闭时长</div>
          <div class="kpi-value kpi-value--green">3.6d</div>
          <div class="kpi-desc">目标 ≤ 5 天 | P1 平均 1.2 天</div>
        </div>
      </div>

      <!-- 图表行 1 -->
      <div class="chart-row">
        <div class="chart-card">
          <div class="chart-title">当月异常响应时长 | P1 / P2 / P3</div>
          <div class="chart-placeholder">
            Bar Chart (P1: 0.6h/1h, P2: 1.8h/4h, P3: 3.2h/8h)
          </div>
        </div>
        <div class="chart-card">
          <div class="chart-title">当月异常关闭时长趋势</div>
          <div class="chart-placeholder">Line Chart (1月-6月)</div>
        </div>
      </div>

      <!-- 专业模块状态 -->
      <div class="section-title">专业模块状态</div>
      <div class="module-row">
        <div class="module-card module-card--active">
          <div class="module-name">主体结构</div>
          <div class="module-score module-score--green">91分</div>
          <div class="module-bar">
            <div class="module-bar__fill module-bar__fill--green"></div>
          </div>
          <div class="module-link">点击查看点检项目与评分</div>
        </div>
        <div class="module-card">
          <div class="module-name">屋面与防水</div>
          <div class="module-score module-score--green">82分</div>
          <div class="module-bar">
            <div class="module-bar__fill module-bar__fill--green"></div>
          </div>
          <div class="module-link">点击查看点检项目与评分</div>
        </div>
        <div class="module-card">
          <div class="module-name">地下管道</div>
          <div class="module-score module-score--green">86分</div>
          <div class="module-bar">
            <div class="module-bar__fill module-bar__fill--green"></div>
          </div>
          <div class="module-link">点击查看点检项目与评分</div>
        </div>
        <div class="module-card">
          <div class="module-name">室内构件</div>
          <div class="module-score module-score--green">89分</div>
          <div class="module-bar">
            <div class="module-bar__fill module-bar__fill--green"></div>
          </div>
          <div class="module-link">点击查看点检项目与评分</div>
        </div>
        <div class="module-card">
          <div class="module-name">符合性报告</div>
          <div class="module-score module-score--green">90分</div>
          <div class="module-bar">
            <div class="module-bar__fill module-bar__fill--green"></div>
          </div>
          <div class="module-link">点击查看点检项目与评分</div>
        </div>
      </div>

      <!-- 检查项目明细 -->
      <div class="section-title">主体结构 | 检查项目明细</div>
      <el-table :data="inspectionData" size="small" class="dash-table">
        <el-table-column prop="item" label="检查项目" min-width="120" />
        <el-table-column prop="cycle" label="周期" width="80" />
        <el-table-column label="检查状态" width="100">
          <template #default="{ row }">
            <span :class="['badge', `badge--${row.statusType}`]">{{
              row.status
            }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="score" label="自动得分" width="80" />
        <el-table-column prop="standard" label="判定标准" min-width="260" />
      </el-table>

      <!-- 异常事务跟进清单 -->
      <div class="section-title">异常事务跟进清单</div>
      <div class="list-toolbar">
        <div class="list-toolbar__item">
          <label>负责人</label>
          <select>
            <option>全部人员</option>
          </select>
        </div>
        <div class="list-toolbar__item">
          <label>发生时间 (起)</label>
          <input type="text" placeholder="yyyy/mm/日" />
        </div>
        <div class="list-toolbar__item">
          <label>发生时间 (止)</label>
          <input type="text" placeholder="yyyy/mm/日" />
        </div>
        <div class="list-toolbar__item">
          <label>完成时间 (起)</label>
          <input type="text" placeholder="yyyy/mm/日" />
        </div>
        <div class="list-toolbar__item">
          <label>完成时间 (止)</label>
          <input type="text" placeholder="yyyy/mm/日" />
        </div>
        <button class="btn">筛选</button>
        <button class="btn">重置</button>
        <span class="list-toolbar__hint">显示全部事务</span>
      </div>

      <el-table :data="issueData" size="small" class="dash-table">
        <el-table-column prop="id" label="序号" width="60" />
        <el-table-column prop="owner" label="负责人" width="80" />
        <el-table-column prop="desc" label="问题描述" min-width="220" />
        <el-table-column prop="solution" label="解决方案" min-width="220" />
        <el-table-column prop="startedAt" label="发生时间" width="140" />
        <el-table-column prop="finishedAt" label="完成时间" width="140" />
        <el-table-column label="状态" width="100">
          <template #default="{ row }">
            <span :class="['badge', `badge--${row.statusType}`]">{{
              row.status
            }}</span>
          </template>
        </el-table-column>
        <el-table-column label="备注" width="120">
          <template #default="{ row }">
            <span :class="['badge', `badge--${row.noteType}`]">{{
              row.note
            }}</span>
          </template>
        </el-table-column>
      </el-table>

      <!-- 底部两个统计图 -->
      <div class="chart-row chart-row--bottom">
        <div class="chart-card">
          <div class="chart-title">巡检负责人 | 任务统计</div>
          <div class="chart-placeholder">Horizontal Bar Chart (6 位负责人)</div>
        </div>
        <div class="chart-card">
          <div class="chart-title">异常问题负责人 | 任务统计</div>
          <div class="chart-placeholder">Bar Chart (6 位负责人)</div>
        </div>
      </div>

      <div class="dash-footer">
        数据为原型演示数据 | 支持厂区切换、专业模块下钻及负责人任务统计
      </div>
    </div>
  </fac-div>
</template>

<style scoped>
.dash {
  padding: 0 16px;
  background: var(--page-bg-color);
  color: var(--page-text-color);
  min-height: 100%;
  font-size: 13px;
}

/* 顶部 */
.dash-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 16px;
}

.dash-title {
  font-size: 24px;
  font-weight: 700;
  color: var(--cpt-strong);
  margin: 0;
}

.dash-subtitle {
  margin: 4px 0 0;
  color: var(--cpt-muted);
  font-size: 12px;
}

.dash-tabs {
  display: flex;
  gap: 8px;
}

.dash-tab {
  padding: 6px 18px;
  border-radius: 4px;
  background: var(--cpt-panel-bg);
  color: var(--cpt-tab-text);
  border: 1px solid var(--cpt-border);
  cursor: pointer;
}

.dash-tab--active {
  background: #1e6fff;
  color: #fff;
  border-color: #1e6fff;
}

/* KPI */
.kpi-row {
  display: grid;
  grid-template-columns: repeat(6, 1fr);
  gap: 12px;
  margin-bottom: 16px;
}

.kpi-card {
  background: var(--cpt-panel-bg);
  border: 1px solid var(--cpt-border);
  border-radius: 6px;
  padding: 14px 16px;
}

.kpi-label {
  color: var(--cpt-muted);
  font-size: 12px;
  margin-bottom: 8px;
}

.kpi-value {
  font-size: 28px;
  font-weight: 700;
  margin-bottom: 6px;
}

.kpi-value--strong {
  color: var(--cpt-strong);
}
.kpi-value--orange {
  color: #ff9a3d;
}
.kpi-value--blue {
  color: #3fb6ff;
}
.kpi-value--green {
  color: #3ddc97;
}

.kpi-desc {
  font-size: 11px;
  color: var(--cpt-muted);
}

.kpi-tags {
  display: flex;
  gap: 6px;
  margin-top: 8px;
}

.kpi-tag {
  font-size: 11px;
  padding: 2px 8px;
  border-radius: 10px;
  border: 1px solid;
}

.kpi-tag--red {
  color: #ff6b6b;
  border-color: #ff6b6b;
}
.kpi-tag--orange {
  color: #ff9a3d;
  border-color: #ff9a3d;
}
.kpi-tag--green {
  color: #3ddc97;
  border-color: #3ddc97;
}

/* 图表行 */
.chart-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
  margin-bottom: 16px;
}

.chart-row--bottom {
  margin-top: 16px;
}

.chart-card {
  background: var(--cpt-panel-bg);
  border: 1px solid var(--cpt-border);
  border-radius: 6px;
  padding: 14px 16px;
}

.chart-title {
  font-size: 14px;
  font-weight: 600;
  color: var(--cpt-strong);
  margin-bottom: 12px;
}

.chart-placeholder {
  height: 240px;
  background: var(--cpt-placeholder-bg);
  border: 1px dashed var(--cpt-border);
  border-radius: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--cpt-placeholder-text);
  font-size: 12px;
}

/* 板块标题 */
.section-title {
  font-size: 16px;
  font-weight: 600;
  color: var(--cpt-strong);
  margin: 16px 0 12px;
}

/* 专业模块 */
.module-row {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 12px;
  margin-bottom: 16px;
}

.module-card {
  background: var(--cpt-panel-bg);
  border: 1px solid var(--cpt-border);
  border-radius: 6px;
  padding: 14px 16px;
}

.module-card--active {
  border-color: #3fb6ff;
}

.module-name {
  font-size: 14px;
  color: var(--cpt-strong);
  margin-bottom: 6px;
}

.module-score {
  font-size: 24px;
  font-weight: 700;
  margin-bottom: 8px;
}

.module-score--green {
  color: #3ddc97;
}

.module-bar {
  height: 6px;
  background: var(--cpt-border);
  border-radius: 3px;
  margin-bottom: 8px;
}

.module-bar__fill {
  height: 100%;
  border-radius: 3px;
}

.module-bar__fill--green {
  width: 90%;
  background: linear-gradient(90deg, #3ddc97, #3fb6ff);
}

.module-link {
  font-size: 11px;
  color: var(--cpt-muted);
}

/* 表格 */
.table-card {
  background: var(--cpt-panel-bg);
  border: 1px solid var(--cpt-border);
  border-radius: 6px;
  padding: 0 16px;
  margin-bottom: 16px;
}

.table-head,
.table-row {
  display: grid;
  grid-template-columns: 1.2fr 0.8fr 1fr 0.8fr 3fr;
  padding: 12px 0;
  border-bottom: 1px solid var(--cpt-border);
  align-items: center;
}

.table-head {
  color: var(--cpt-muted);
  font-weight: 600;
}

.table-head--wide {
  grid-template-columns: 0.5fr 0.8fr 2fr 2fr 1fr 1fr 0.8fr 1fr;
}

.table-row--wide {
  grid-template-columns: 0.5fr 0.8fr 2fr 2fr 1fr 1fr 0.8fr 1fr;
}

.table-row:last-child {
  border-bottom: none;
}

.table-standard {
  font-size: 12px;
  color: var(--cpt-muted);
}

/* 状态徽章 */
.badge {
  display: inline-block;
  padding: 2px 10px;
  border-radius: 10px;
  font-size: 11px;
}

.badge--green {
  background: rgba(61, 220, 151, 0.15);
  color: #3ddc97;
}
.badge--orange {
  background: rgba(255, 154, 61, 0.15);
  color: #ff9a3d;
}
.badge--red {
  background: rgba(255, 107, 107, 0.15);
  color: #ff6b6b;
}

/* 筛选工具栏 */
.list-toolbar {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
  margin-bottom: 12px;
}

.list-toolbar__item {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.list-toolbar__item label {
  font-size: 11px;
  color: var(--cpt-muted);
}

.list-toolbar__item select,
.list-toolbar__item input {
  background: var(--cpt-panel-bg);
  border: 1px solid var(--cpt-border);
  color: var(--cpt-table-text);
  padding: 6px 10px;
  border-radius: 4px;
  min-width: 120px;
}

.btn {
  padding: 6px 16px;
  background: #1e6fff;
  color: #fff;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  align-self: flex-end;
}

.list-toolbar__hint {
  margin-left: auto;
  color: #3fb6ff;
  cursor: pointer;
}

/* 底部 */
.dash-footer {
  text-align: center;
  color: var(--cpt-placeholder-text);
  font-size: 11px;
  padding: 16px 0;
}

/* el-table 深色覆盖 */
.dash-table {
  background: transparent;
  margin-bottom: 16px;
}

.dash-table :deep(.el-table__inner-wrapper::before) {
  background: var(--cpt-border);
}

.dash-table :deep(th.el-table__cell) {
  background: var(--cpt-table-head-bg);
  color: var(--cpt-muted);
  border-bottom: 1px solid var(--cpt-border);
}

.dash-table :deep(td.el-table__cell) {
  background: var(--cpt-panel-bg);
  color: var(--cpt-table-text);
  border-bottom: 1px solid var(--cpt-border);
}

.dash-table :deep(.el-table__row:hover > td.el-table__cell) {
  background: var(--cpt-table-hover-bg) !important;
}
</style>
