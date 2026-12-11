<script setup lang="ts">
import { onMounted, ref, watch } from "vue";
import { useI18n } from "vue-i18n";
import { ElMessage } from "element-plus";
import { chart } from "./mixin/chart";
import { useThemeStore } from "@/store/theme"; //日夜切换
import { useLocaleStore } from "@/store/locale";
import facLayout from "@/components/fac-layout.vue";
import FacCard from "@/components/fac-card.vue";
import { useECharts } from "@/hooks/useECharts";
import { useUserStore } from "@/store/user";
import { faccockpitPermissionPage } from "@/api/login";

const themeStore = useThemeStore();

const userinfo = useUserStore();

// ---- i18n 示例：文字取自 locales/demo.ts ----
const { t } = useI18n();
const localeStore = useLocaleStore();
const name = ref("");
const sayHello = () => {
  // 脚本里同样用 t()，比如 ElMessage 的文案
  ElMessage.success(t("demo.success", { name: name.value.trim() || "Fac" }));
};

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
onMounted(() => {
  getchartdata();
  console.log(" userinfo ----->  ", userinfo.$state);
});
const refreshing = () => {
  console.log("1  ----->  ", 1);
};
const getPermissionPage = async () => {
  // const res = await faccockpitPermissionPage({
  //   pageNum: 1,
  //   pageSize: 10,
  // });
  console.log("userinfo.$state.  ----->  ", userinfo.$state.permissionslist);
  console.log(" userinfo ----->  ", useUserStore().$state.info.superAdmin);
  // console.log(" res ----->  ", res);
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

    <!-- i18n 示例：模板里用 t("模块.key")，属性用 :placeholder="t(...)" -->
    <fac-card class="i18n-card" :title="t('demo.cardTitle')">
      <div class="i18n-demo">
        <h3 class="i18n-demo__title">{{ t("demo.title") }}</h3>
        <p class="i18n-demo__desc">{{ t("demo.desc") }}</p>
        <div class="i18n-demo__row">
          <el-input
            v-model="name"
            class="i18n-demo__input"
            :placeholder="t('demo.usernamePlaceholder')"
          />
          <el-button type="primary" @click="getPermissionPage">
            {{ t("demo.submit") }}
          </el-button>
          <el-button @click="localeStore.toggleLang()">
            {{ t("demo.switch") }}
          </el-button>
        </div>
        <p class="i18n-demo__meta">
          {{ t("demo.username") }}: {{ name || "—" }} ·
          {{ t("demo.total", { n: 3 }) }}
        </p>
      </div>
    </fac-card>

    <!-- 用户 store 示例：登录后写入，刷新页面从 localStorage 恢复 -->
    <fac-card class="user-card" title="用户信息">
      <div class="user-info">
        <el-avatar :size="48" :src="userinfo.avatar || undefined">
          {{ (userinfo.displayName || "U").slice(0, 1) }}
        </el-avatar>
        <div class="user-info__items">
          <div class="user-info__item">
            <span>姓名</span>{{ userinfo.displayName || "—" }}
          </div>
          <div class="user-info__item">
            <span>工号</span>{{ userinfo.user?.userCode || "—" }}
          </div>
          <div class="user-info__item">
            <span>账号类型</span>{{ userinfo.user?.accountType || "—" }}
          </div>
          <div class="user-info__item">
            <span>用户 ID</span>{{ userinfo.user?.id ?? "—" }}
          </div>
          <div class="user-info__item">
            <span>超级管理员</span>{{ userinfo.superAdmin ? "是" : "否" }}
          </div>
          <div class="user-info__item">
            <span>角色</span>{{ userinfo.roles.join("、") || "—" }}
          </div>
          <div class="user-info__item">
            <span>权限数</span>{{ userinfo.permissions.length }}
          </div>
        </div>
      </div>
    </fac-card>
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

/* ---- i18n 示例样式 ---- */
.i18n-card {
  width: 100%;
  margin-top: 16px;
}

.i18n-demo__title {
  margin-bottom: 6px;
  font-size: 16px;
  font-weight: 600;
  color: var(--cpt-strong);
}

.i18n-demo__desc {
  margin-bottom: 16px;
  font-size: 13px;
  color: var(--cpt-muted);
}

.i18n-demo__row {
  display: flex;
  align-items: center;
  gap: 12px;
}

.i18n-demo__input {
  width: 240px;
}

.i18n-demo__meta {
  margin-top: 12px;
  font-size: 13px;
  color: var(--cpt-muted);
}

/* ---- 用户信息示例 ---- */
.user-card {
  width: 100%;
  margin-top: 16px;
}

.user-info {
  display: flex;
  align-items: flex-start;
  gap: 20px;
}

.user-info__items {
  display: grid;
  flex: 1;
  grid-template-columns: repeat(auto-fill, minmax(190px, 1fr));
  gap: 10px 24px;
}

.user-info__item {
  font-size: 13px;
  color: var(--cpt-strong);
}

.user-info__item span {
  display: inline-block;
  min-width: 72px;
  color: var(--cpt-muted);
}
</style>
