<template>
  <div class="sidebar">
    <el-menu
      class="sidebar-el-menu"
      :default-active="onRoutes"
      :collapse="sidebar.collapse"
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
  padding: 14px 10px;
  box-sizing: border-box;
  /* 顶部主色光晕 + 纵向底色渐变：渐变方向朝菜单文字色偏移一点，
     深色 / 浅色侧边栏都能拿到自然的层次，不会出现生硬的纯色块 */
  background:
    radial-gradient(
      90% 42% at 10% 0%,
      color-mix(in srgb, var(--el-color-primary) 16%, transparent),
      transparent 70%
    ),
    linear-gradient(
      180deg,
      var(--sidebar-bg-color) 0%,
      color-mix(in srgb, var(--sidebar-bg-color) 92%, var(--sidebar-text-color))
        100%
    );
  border-right: 1px solid
    color-mix(in srgb, var(--sidebar-text-color) 8%, transparent);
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
  /* 不再通过 el-menu 的 background-color / text-color 属性传内联色，
     全部交给主题变量，日间/夜间切换时自动跟随 */
  --el-menu-bg-color: transparent;
  --el-menu-text-color: var(--sidebar-text-color);
  --el-menu-active-color: var(--el-color-primary);
  --el-menu-hover-bg-color: color-mix(
    in srgb,
    var(--sidebar-text-color) 12%,
    transparent
  );
  --el-menu-hover-text-color: var(--el-color-primary);
  min-height: 100%;
  border-right: none;
  background: transparent !important;
}

/* 菜单项 */
.sidebar-el-menu :deep(.el-menu-item),
.sidebar-el-menu :deep(.el-sub-menu__title) {
  height: 46px;
  line-height: 46px;
  /* margin: 5px 0; */
  border-radius: 12px;
  font-size: 14px;
  letter-spacing: 0.3px;
  /* 只过渡颜色类属性，避免折叠/展开时 padding、宽高被动画带动而抖动 */
  transition:
    background-color 0.25s ease,
    color 0.25s ease,
    box-shadow 0.25s ease;
}

/* 一级菜单图标做成圆角小方块，作为菜单的视觉锚点 */
.sidebar-el-menu :deep(.el-menu-item .el-icon),
.sidebar-el-menu
  :deep(.el-sub-menu__title .el-icon:not(.el-sub-menu__icon-arrow)) {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  /* margin-right: 10px; */
  border-radius: 9px;
  font-size: 15px;
  background: color-mix(in srgb, var(--sidebar-text-color) 10%, transparent);
  transition:
    background 0.25s ease,
    color 0.25s ease;
}

/* 子菜单里的图标保持简洁，不再叠方块 */
.sidebar-el-menu :deep(.el-sub-menu .el-menu .el-icon) {
  width: auto;
  height: auto;
  background: transparent;
  border-radius: 0;
}

/* hover：按菜单文字色做半透明叠加，深色/浅色侧边栏都适用；文字用主题主色
   （排除激活项，避免激活项的渐变胶囊被 hover 覆盖） */
.sidebar-el-menu :deep(.el-menu-item:not(.is-active):hover),
.sidebar-el-menu :deep(.el-sub-menu__title:hover) {
  background-color: color-mix(
    in srgb,
    var(--sidebar-text-color) 12%,
    transparent
  ) !important;
  color: var(--el-color-primary) !important;
}

.sidebar-el-menu :deep(.el-menu-item:not(.is-active):hover .el-icon),
.sidebar-el-menu
  :deep(.el-sub-menu__title:hover .el-icon:not(.el-sub-menu__icon-arrow)) {
  background: color-mix(in srgb, var(--el-color-primary) 16%, transparent);
  color: var(--el-color-primary);
}

/* 激活项：主题主色渐变胶囊 + 外投影 + 顶部内高光 */
.sidebar-el-menu :deep(.el-menu-item.is-active) {
  background: linear-gradient(
    135deg,
    var(--el-color-primary),
    var(--el-color-primary-light-3)
  ) !important;
  color: #fff !important;
  box-shadow:
    0 6px 18px color-mix(in srgb, var(--el-color-primary) 38%, transparent),
    inset 0 1px 0 rgba(255, 255, 255, 0.25);
}

.sidebar-el-menu :deep(.el-menu-item.is-active .el-icon) {
  background: rgba(255, 255, 255, 0.22);
  color: #fff;
}

/* 子菜单展开面板：半透明底 + 细描边，像一张内嵌卡片 */
.sidebar-el-menu :deep(.el-sub-menu .el-menu) {
  background: color-mix(
    in srgb,
    var(--sidebar-text-color) 10%,
    transparent
  ) !important;
  border: 1px solid
    color-mix(in srgb, var(--sidebar-text-color) 8%, transparent);
  border-radius: 12px;
  /* 不设 padding：EP 折叠动画会同时过渡 padding-top/bottom，
     展开过程中会带着子项文字上下漂移（看起来像抖动） */
  padding: 0;
}

/* 折叠态：图标方块居中，去掉右侧间距 */
.sidebar-el-menu.el-menu--collapse :deep(.el-menu-item),
.sidebar-el-menu.el-menu--collapse :deep(.el-sub-menu__title) {
  padding: 0 !important;
  justify-content: center;
}

.sidebar-el-menu.el-menu--collapse :deep(.el-icon) {
  margin-right: 0;
}
</style>
