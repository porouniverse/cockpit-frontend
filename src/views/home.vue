<template>
  <div class="wrapper">
    <v-header />
    <v-sidebar v-show="layout.sidebarVisible" />
    <div
      class="content-box"
      :class="{
        'content-collapse': sidebar.collapse && layout.sidebarVisible,
        'content-full': !layout.sidebarVisible,
      }"
    >
      <v-tabs v-show="layout.tabsVisible"></v-tabs>
      <div class="content">
        <router-view v-slot="{ Component, route }">
          <transition name="move" mode="out-in">
            <!-- <keep-alive :include="tabs.nameList"> -->
            <component :is="Component" :key="route.path"></component>
            <!-- </keep-alive> -->
          </transition>
        </router-view>
      </div>
    </div>
  </div>
</template>
<script setup lang="ts">
import { useSidebarStore } from "@/store/sidebar";
import { useLayoutStore } from "@/store/layout";
import { useTabsStore } from "@/store/tabs";
import vHeader from "@/components/header.vue";
import vSidebar from "@/components/sidebar.vue";
import vTabs from "@/components/tabs.vue";

const sidebar = useSidebarStore();
const layout = useLayoutStore();
const tabs = useTabsStore();
</script>

<style>
.wrapper {
  /* 跟随 autofit 拉伸后的 #app 高度（= 视口高 / 缩放比）。
     写 100vh 会比 #app 矮，配合 overflow: hidden 会把内容区底部裁掉，
     导致滚动条到底也看不到最底部 */
  height: 100%;
  overflow: hidden;
}
.content-box {
  position: absolute;
  left: 250px;
  right: 0;
  top: 70px;
  bottom: 0;
  /* padding-bottom: 30px; */
  transition: left 0.22s cubic-bezier(0.4, 0, 0.2, 1);
  background: var(--page-bg-color);
  overflow: hidden;
  /* 纵向排：标签栏占自身高度，内容区吃剩下的高度，
     避免内容区 100% 高 + 标签栏叠加后超出被裁掉 */
  display: flex;
  flex-direction: column;
}

.content {
  width: auto;
  flex: 1;
  min-height: 0;
  padding: 8px;
  overflow-y: scroll;
  /* 切换动画有 15px 横向位移，避免撑出横向滚动条 */
  overflow-x: hidden;
  box-sizing: border-box;
  color: var(--page-text-color);
  /* 内容区内的文字默认跟随「字体颜色」设置 */
  --el-text-color-primary: var(--page-text-color);
}

/* 内容区卡片跟随「盒子颜色」设置 */
.content .el-card {
  --el-card-bg-color: var(--box-bg-color);
}

.content::-webkit-scrollbar {
  width: 0;
}

.content-collapse {
  left: 65px;
}

.content-full {
  left: 0;
}
</style>
