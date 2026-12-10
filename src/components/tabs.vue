<template>
  <div class="tabs-container">
    <el-tabs
      v-model="activePath"
      class="tabs"
      :closable="tabs.list.length > 1"
      @tab-click="clickTabls"
      @tab-remove="closeTabs"
    >
      <el-tab-pane
        v-for="item in tabs.list"
        :key="item.path"
        :label="tabLabel(item)"
        :name="item.path"
        @click="setTags(item)"
      ></el-tab-pane>
    </el-tabs>
    <div class="Tabs-close-box">
      <el-dropdown @command="handleTags">
        <el-button size="small">
          标签选项
          <el-icon class="el-icon--right">
            <arrow-down />
          </el-icon>
        </el-button>
        <template #dropdown>
          <el-dropdown-menu size="small">
            <el-dropdown-item command="other">关闭其他</el-dropdown-item>
            <el-dropdown-item command="current">关闭当前</el-dropdown-item>
            <!-- <el-dropdown-item command="all">关闭所有</el-dropdown-item> -->
          </el-dropdown-menu>
        </template>
      </el-dropdown>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from "vue";
import { useTabsStore } from "../store/tabs";
import { onBeforeRouteUpdate, useRoute, useRouter } from "vue-router";
import { useTranslate } from "@/hooks/useTranslate";

const route = useRoute();
const router = useRouter();
const activePath = ref(route.fullPath);
const tabs = useTabsStore();
const { t, te } = useTranslate();
// 标签文案跟随菜单语言包，没有对应 key 时回退路由 meta.title
const tabLabel = (item: { name?: string; title: string }) => {
  const key = `sidebar.${item.name}`;
  return item.name && te(key) ? t(key) : item.title;
};
// 设置标签
const setTags = (route: any) => {
  const isExist = tabs.list.some((item) => {
    return item.path === route.fullPath;
  });
  if (!isExist) {
    tabs.setTabsItem({
      name: route.name,
      title: route.meta.title,
      path: route.fullPath,
    });
  }
};
setTags(route);
onBeforeRouteUpdate((to) => {
  setTags(to);
});

// 关闭全部标签
const closeAll = () => {
  // 只剩一个标签时保留最后一个，避免关完没有任何标签
  if (tabs.list.length <= 1) return;
  tabs.clearTabs();
  router.push("/");
};
// 关闭其他标签
const closeOther = () => {
  const curItem = tabs.list.filter((item) => {
    return item.path === route.fullPath;
  });
  tabs.closeTabsOther(curItem);
};
const handleTags = (command: string) => {
  switch (command) {
    case "current":
      // 关闭当前页面的标签页
      tabs.closeCurrentTag({
        $router: router,
        $route: route,
      });
      break;
    case "all":
      closeAll();
      break;

    case "other":
      closeOther();
      break;
  }
};

const clickTabls = (item: any) => {
  router.push(item.props.name);
};
const closeTabs = (path: string) => {
  // 只剩一个标签时不可关闭
  if (tabs.list.length <= 1) return;
  const index = tabs.list.findIndex((item) => item.path === path);
  if (index === -1) return;
  tabs.delTabsItem(index);
  const item = tabs.list[index] || tabs.list[index - 1];
  router.push(item ? item.path : "/");
};

watch(
  () => route.fullPath,
  (newVal, oldVal) => {
    activePath.value = newVal;
  },
);
</script>

<style>
/* 非 scoped：要覆盖 Element Plus 的 el-tabs 内部类 */
.tabs-container {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 6px 10px 4px;
  overflow: hidden;
}

.tabs {
  flex: 1;
  min-width: 0;
}

.tabs .el-tabs__header {
  margin: 0;
}

/* 去掉默认下划线和底部边框，改为胶囊标签 */
.tabs .el-tabs__nav-wrap::after {
  display: none;
}

.tabs .el-tabs__active-bar {
  display: none;
}

.tabs .el-tabs__nav {
  display: flex;
  gap: 6px;
  border: none;
}

.tabs .el-tabs__item {
  height: 30px;
  line-height: 30px;
  padding: 0 12px !important;
  font-size: 13px;
  color: var(--page-text-color);
  background: color-mix(in srgb, var(--page-text-color) 5%, transparent);
  border: 1px solid color-mix(in srgb, var(--page-text-color) 9%, transparent);
  border-radius: 8px;
  transition:
    color 0.15s ease,
    background-color 0.15s ease,
    border-color 0.15s ease;
}

.tabs .el-tabs__item:hover {
  color: var(--el-color-primary);
}

.tabs .el-tabs__item.is-active {
  color: var(--el-color-primary);
  font-weight: 600;
  background: color-mix(in srgb, var(--el-color-primary) 12%, transparent);
  border-color: color-mix(in srgb, var(--el-color-primary) 30%, transparent);
}

/* 关闭图标：默认贴边，给个圆形热区，悬停变危险色 */
.tabs .el-tabs__item .el-icon.is-icon-close {
  margin-left: 6px;
  border-radius: 50%;
  transition:
    color 0.15s ease,
    background-color 0.15s ease;
}

.tabs .el-tabs__item .el-icon.is-icon-close:hover {
  color: var(--el-color-danger);
  background: color-mix(in srgb, var(--el-color-danger) 14%, transparent);
}

.tabs .el-tabs__nav-next,
.tabs .el-tabs__nav-prev {
  line-height: 30px;
}

/* 右侧「标签选项」按钮：与标签同高的幽灵按钮 */
.Tabs-close-box {
  flex: none;
}

.Tabs-close-box .el-button {
  height: 30px;
  border-radius: 8px;
  color: var(--page-text-color);
  background: color-mix(in srgb, var(--page-text-color) 5%, transparent);
  border-color: color-mix(in srgb, var(--page-text-color) 9%, transparent);
}

.Tabs-close-box .el-button:hover {
  color: var(--el-color-primary);
  background: color-mix(in srgb, var(--el-color-primary) 10%, transparent);
  border-color: color-mix(in srgb, var(--el-color-primary) 30%, transparent);
}
</style>
