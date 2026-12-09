<template>
  <div
    ref="sideRef"
    class="sidebar"
    :class="{ 'is-collapse': sidebar.collapse }"
    @transitionend="onSidebarTransitionEnd"
  >
    <el-menu
      class="sidebar-el-menu"
      :default-active="onRoutes"
      :collapse="menuCollapsed"
      :collapse-transition="false"
      router
    >
      <sidebar-item
        v-for="item in menu.list"
        :key="item.index"
        :item="item"
      ></sidebar-item>
    </el-menu>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from "vue";
import { useSidebarStore } from "../store/sidebar";
import { useMenuStore } from "../store/menu";
import { useRoute } from "vue-router";
import SidebarItem from "./sidebar-item.vue";

const route = useRoute();
const onRoutes = computed(() => {
  return route.path;
});

const sidebar = useSidebarStore();
const menu = useMenuStore();

// 收起时延迟切换菜单折叠态：宽度过渡期间保留完整菜单、文字由右缘逐渐裁掉，
// 与展开时“随宽度逐渐露出文字”镜像；过渡结束再切成图标态（悬停弹层依赖折叠态）
const sideRef = ref<HTMLElement | null>(null);
const menuCollapsed = ref(sidebar.collapse);
watch(
  () => sidebar.collapse,
  (collapsed) => {
    if (!collapsed) menuCollapsed.value = false;
  },
);
const onSidebarTransitionEnd = (e: TransitionEvent) => {
  if (e.target !== sideRef.value || e.propertyName !== "width") return;
  if (sidebar.collapse) menuCollapsed.value = true;
};
</script>

<style scoped>
.sidebar {
  display: block;
  position: absolute;
  left: 0;
  top: 70px;
  bottom: 0;
  /* 与 .content-box 的 left 过渡保持同一曲线/时长：
     侧边栏右缘始终贴着内容区左缘，收/开不再出现空白带 */
  width: 250px;
  overflow-y: auto;
  overflow-x: hidden;
  padding: 12px 10px;
  box-sizing: border-box;
  background: var(--sidebar-bg-color);
  border-right: 1px solid
    color-mix(in srgb, var(--sidebar-text-color) 8%, transparent);
  transition: width 0.22s cubic-bezier(0.4, 0, 0.2, 1);
}

.sidebar.is-collapse {
  /* 内边距保持不变：收回动画期间图标位置不漂移，只在末尾切图标态时居中 */
  width: 65px;
}

.sidebar::-webkit-scrollbar {
  width: 4px;
}

.sidebar::-webkit-scrollbar-thumb {
  background: color-mix(in srgb, var(--sidebar-text-color) 22%, transparent);
  border-radius: 2px;
}

.sidebar-el-menu:not(.el-menu--collapse) {
  width: 230px;
  border-right: none;
  background: transparent !important;
}

.sidebar-el-menu {
  /* 颜色全部交给主题变量，日间/夜间自动跟随 */
  --el-menu-bg-color: transparent;
  --el-menu-text-color: var(--sidebar-text-color);
  --el-menu-active-color: var(--el-color-primary);
  --el-menu-hover-bg-color: color-mix(
    in srgb,
    var(--sidebar-text-color) 8%,
    transparent
  );
  /* 悬停只加底色，文字颜色保持不动，视觉更安静 */
  --el-menu-hover-text-color: var(--sidebar-text-color);
  min-height: 100%;
  border-right: none;
  background: transparent !important;
}

/* 菜单项：扁平静态样式，只过渡底色和文字色 */
.sidebar-el-menu :deep(.el-menu-item),
.sidebar-el-menu :deep(.el-sub-menu__title) {
  position: relative;
  height: 42px;
  line-height: 42px;
  margin: 2px 0;
  border-radius: 8px;
  font-size: 14px;
  transition:
    background-color 0.15s ease,
    color 0.15s ease;
}

.sidebar-el-menu :deep(.el-icon) {
  font-size: 18px;
}

.sidebar-el-menu :deep(.el-menu-item .el-icon),
.sidebar-el-menu :deep(.el-sub-menu__title .el-icon) {
  margin-right: 10px;
}

/* 激活项：主色淡底 + 左侧主色指示条，不用渐变和投影 */
.sidebar-el-menu :deep(.el-menu-item.is-active) {
  background-color: color-mix(
    in srgb,
    var(--el-color-primary) 12%,
    transparent
  ) !important;
  color: var(--el-color-primary) !important;
}

.sidebar-el-menu :deep(.el-menu-item.is-active)::before {
  content: "";
  position: absolute;
  left: 6px;
  top: 50%;
  width: 3px;
  height: 16px;
  margin-top: -8px;
  border-radius: 2px;
  background: var(--el-color-primary);
}

/* 子菜单面板：透明底，不用卡片式描边 */
.sidebar-el-menu :deep(.el-sub-menu .el-menu) {
  background: transparent !important;
  border: none;
  padding: 0;
}

/* 子级菜单项缩进 + 更紧凑的高度 */
.sidebar-el-menu :deep(.el-sub-menu .el-menu .el-menu-item) {
  height: 38px;
  line-height: 38px;
  padding-left: 46px !important;
}

.sidebar-el-menu
  :deep(.el-sub-menu .el-menu .el-sub-menu .el-menu .el-menu-item) {
  padding-left: 62px !important;
}

/* 折叠态：菜单撑满收缩后的容器，图标居中 */
.sidebar-el-menu.el-menu--collapse {
  width: 100%;
}

/* 折叠态：普通菜单项被 EP 包了一层 tooltip 触发层（默认 padding 0 20px 左对齐），
   需一并居中，否则与子菜单图标错位 12px */
.sidebar-el-menu.el-menu--collapse :deep(.el-menu-tooltip__trigger) {
  padding: 0 !important;
  justify-content: center;
}

/* 折叠态：隐藏滚动条占位，图标列才能相对整条侧边栏居中 */
.sidebar.is-collapse {
  scrollbar-width: none;
}

.sidebar.is-collapse::-webkit-scrollbar {
  width: 0;
}

/* 折叠态：图标居中，隐藏激活条 */
.sidebar-el-menu.el-menu--collapse :deep(.el-menu-item),
.sidebar-el-menu.el-menu--collapse :deep(.el-sub-menu__title) {
  padding: 0 !important;
  justify-content: center;
}

.sidebar-el-menu.el-menu--collapse :deep(.el-icon) {
  margin-right: 0;
}

.sidebar-el-menu.el-menu--collapse
  :deep(.el-menu-item.is-active)::before {
  display: none;
}
</style>
