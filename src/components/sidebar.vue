<template>
  <div class="sidebar">
    <el-menu
      class="sidebar-el-menu"
      :default-active="onRoutes"
      :collapse="sidebar.collapse"
      :background-color="sidebar.bgColor"
      :text-color="sidebar.textColor"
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
import { computed } from "vue";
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
</script>

<style scoped>
.sidebar {
  display: block;
  position: absolute;
  left: 0;
  top: 70px;
  bottom: 0;
  overflow-y: auto;
  overflow-x: hidden;
  padding: 12px 10px;
  box-sizing: border-box;
  /* 菜单背景色跟随「菜单主题」设置（变量由 sidebar store 同步，见 store/sidebar.ts） */
  background: var(--sidebar-bg-color);
}

.sidebar::-webkit-scrollbar {
  width: 4px;
}

.sidebar::-webkit-scrollbar-thumb {
  background: color-mix(in srgb, var(--sidebar-text-color) 30%, transparent);
  border-radius: 2px;
}

.sidebar-el-menu:not(.el-menu--collapse) {
  width: 230px;
  border-right: none;
  background: transparent !important;
}

.sidebar-el-menu {
  min-height: 100%;
  border-right: none;
  background: transparent !important;
}

/* 菜单项 */
.sidebar-el-menu :deep(.el-menu-item),
.sidebar-el-menu :deep(.el-sub-menu__title) {
  height: 46px;
  line-height: 46px;
  margin: 4px 0;
  border-radius: 10px;
  font-size: 14px;
  letter-spacing: 0.3px;
  transition: all 0.25s ease;
}

/* hover：按菜单文字色做半透明叠加，深色/浅色侧边栏都适用；文字用主题主色 */
.sidebar-el-menu :deep(.el-menu-item:hover),
.sidebar-el-menu :deep(.el-sub-menu__title:hover) {
  background-color: color-mix(
    in srgb,
    var(--sidebar-text-color) 12%,
    transparent
  ) !important;
  color: var(--el-color-primary) !important;
}

/* 激活项：主题主色渐变 + 主色投影 */
.sidebar-el-menu :deep(.el-menu-item.is-active) {
  background: linear-gradient(
    135deg,
    var(--el-color-primary),
    var(--el-color-primary-light-3)
  ) !important;
  color: #fff !important;
  box-shadow: 0 4px 14px
    color-mix(in srgb, var(--el-color-primary) 35%, transparent);
}

/* 子菜单展开时背景：同样按菜单文字色自适应 */
.sidebar-el-menu :deep(.el-sub-menu .el-menu) {
  background: color-mix(
    in srgb,
    var(--sidebar-text-color) 10%,
    transparent
  ) !important;
  border-radius: 10px;
  padding: 4px;
}

/* 图标间距 */
.sidebar-el-menu :deep(.el-menu-item .el-icon),
.sidebar-el-menu :deep(.el-sub-menu__title .el-icon) {
  font-size: 16px;
  margin-right: 10px;
}
</style>
