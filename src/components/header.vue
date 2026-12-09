<template>
  <div class="header">
    <!-- 折叠按钮 -->
    <div class="header-left">
      <div class="brand">
        <img class="logo" src="../assets/img/logo.svg" alt="" />
      </div>
      <div class="web-title">Fac驾驶舱</div>
      <div
        class="collapse-btn"
        v-show="layout.sidebarVisible"
        @click="collapseChage"
      >
        <el-icon v-if="sidebar.collapse">
          <Expand />
        </el-icon>
        <el-icon v-else>
          <Fold />
        </el-icon>
      </div>
    </div>
    <div class="header-right">
      <div class="header-user-con">
        <div class="btn-icon" @click="router.push('/theme')">
          <el-tooltip effect="dark" content="设置主题" placement="bottom">
            <el-icon :size="20"><Brush /></el-icon>
          </el-tooltip>
        </div>
        <div class="btn-icon" @click="router.push('/ucenter')">
          <el-tooltip
            effect="dark"
            :content="message ? `有${message}条未读消息` : `消息中心`"
            placement="bottom"
          >
            <el-icon :size="20"><Bell /></el-icon>
          </el-tooltip>
          <span class="btn-bell-badge" v-if="message"></span>
        </div>
        <div class="btn-icon" @click="setFullScreen">
          <el-tooltip
            effect="dark"
            :content="isFullScreen ? '退出全屏' : '全屏'"
            placement="bottom"
          >
            <el-icon :size="20"><FullScreen /></el-icon>
          </el-tooltip>
        </div>
        <div
          class="btn-icon"
          :class="{ 'is-loading': refreshing }"
          @click="refreshPage"
        >
          <el-tooltip effect="dark" content="刷新页面" placement="bottom">
            <el-icon :size="20"><Refresh /></el-icon>
          </el-tooltip>
        </div>
        <!-- 用户头像 -->
        <el-avatar class="user-avator" :size="30" :src="imgurl" />
        <!-- 用户名下拉菜单 -->
        <el-dropdown class="user-name" trigger="click" @command="handleCommand">
          <span class="el-dropdown-link">
            {{ username }}
            <el-icon class="el-icon--right">
              <arrow-down />
            </el-icon>
          </span>
          <template #dropdown>
            <el-dropdown-menu>
              <el-dropdown-item command="user">个人中心</el-dropdown-item>
              <el-dropdown-item divided command="loginout"
                >退出登录</el-dropdown-item
              >
            </el-dropdown-menu>
          </template>
        </el-dropdown>
        <!-- 界面设置 -->
        <div class="btn-icon" @click="settingsVisible = true">
          <el-tooltip effect="dark" content="界面设置" placement="bottom">
            <el-icon :size="20"><Setting /></el-icon>
          </el-tooltip>
        </div>
      </div>
    </div>
    <el-drawer
      v-model="settingsVisible"
      title="界面设置"
      direction="rtl"
      size="300px"
      class="settings-drawer"
    >
      <div class="setting-section">主题</div>
      <div class="setting-row">
        <div>
          <div class="setting-name">主题模式</div>
          <div class="setting-desc">切换日间 / 夜间主题</div>
        </div>
        <el-switch
          ref="themeSwitchRef"
          v-model="isDark"
          inline-prompt
          active-text="夜"
          inactive-text="日"
        />
      </div>
      <div class="setting-section setting-section--gap">布局</div>
      <div class="setting-row">
        <div>
          <div class="setting-name">左侧菜单</div>
          <div class="setting-desc">显示或隐藏侧边栏导航</div>
        </div>
        <el-switch v-model="layout.sidebarVisible" />
      </div>
      <div class="setting-row">
        <div>
          <div class="setting-name">标签页</div>
          <div class="setting-desc">显示或隐藏顶部页签</div>
        </div>
        <el-switch v-model="layout.tabsVisible" />
      </div>
    </el-drawer>
  </div>
</template>
<script setup lang="ts">
import { onMounted, onBeforeUnmount, ref, watch } from "vue";
import { useSidebarStore } from "../store/sidebar";
import { useLayoutStore } from "../store/layout";
import { useThemeStore } from "../store/theme";
import { useRouter } from "vue-router";
import imgurl from "../assets/img/img.jpg";

const username: string | null = localStorage.getItem("vuems_name");
const message: number = 2;

const sidebar = useSidebarStore();
const layout = useLayoutStore();
const themeStore = useThemeStore();
const settingsVisible = ref(false);
const themeSwitchRef = ref<{ $el?: HTMLElement } | null>(null);
// 开关状态单独维护：点击立即翻转，不用等幕布盖满才提交主题
const isDark = ref(themeStore.mode === "dark");
watch(isDark, (value) => {
  // 以开关中心为动画圆心
  const rect = themeSwitchRef.value?.$el?.getBoundingClientRect();
  themeStore.setMode(
    value ? "dark" : "light",
    rect
      ? { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 }
      : undefined,
  );
});
// 从主题页等其他入口切换后，同步开关状态
watch(
  () => themeStore.mode,
  (mode) => {
    isDark.value = mode === "dark";
  },
);
// 侧边栏折叠
const collapseChage = () => {
  sidebar.handleCollapse();
};

onMounted(() => {
  if (document.body.clientWidth < 1500) {
    collapseChage();
  }
});

// 用户名下拉菜单选择事件
const router = useRouter();
const handleCommand = (command: string) => {
  if (command == "loginout") {
    localStorage.removeItem("vuems_name");
    router.push("/login");
  } else if (command == "user") {
    router.push("/ucenter");
  }
};

// 刷新页面：先转 400ms 给用户反馈，再整页重载
const refreshing = ref(false);
const refreshPage = () => {
  if (refreshing.value) return;
  refreshing.value = true;
  setTimeout(() => window.location.reload(), 400);
};

const isFullScreen = ref(false);
const setFullScreen = () => {
  if (!document.fullscreenElement) {
    document.documentElement.requestFullscreen();
  } else {
    document.exitFullscreen();
  }
};
const onFullScreenChange = () => {
  isFullScreen.value = !!document.fullscreenElement;
};
onMounted(() => {
  document.addEventListener("fullscreenchange", onFullScreenChange);
});
onBeforeUnmount(() => {
  document.removeEventListener("fullscreenchange", onFullScreenChange);
});
</script>
<style scoped>
.header {
  position: relative;
  display: flex;
  justify-content: space-between;
  align-items: center;
  box-sizing: border-box;
  width: 100%;
  height: 70px;
  color: var(--header-text-color);
  /* 底色：主题头部色向右过渡出一点主色，比纯色更有层次 */
  background: linear-gradient(
    90deg,
    var(--header-bg-color) 0%,
    color-mix(in srgb, var(--header-bg-color) 82%, var(--el-color-primary)) 100%
  );
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.12);
}

/* 底部主色光带：两端淡出，作为头部和内容区的分隔线 */
.header::after {
  content: "";
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  height: 2px;
  background: linear-gradient(
    90deg,
    transparent,
    var(--el-color-primary) 30%,
    var(--el-color-primary) 70%,
    transparent
  );
  opacity: 0.6;
  pointer-events: none;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 12px;
  padding-left: 20px;
  height: 100%;
}

/* logo 底座：半透明玻璃块，深浅头部主题都能衬托彩色 logo */
.brand {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  border-radius: 12px;
  background: color-mix(in srgb, var(--header-text-color) 10%, transparent);
  box-shadow: inset 0 0 0 1px
    color-mix(in srgb, var(--header-text-color) 14%, transparent);
}

.logo {
  display: block;
  width: 24px;
  height: 24px;
}

.web-title {
  font-size: 21px;
  font-weight: 600;
  letter-spacing: 1px;
}

.collapse-btn {
  display: flex;
  justify-content: center;
  align-items: center;
  width: 36px;
  height: 36px;
  border-radius: 10px;
  cursor: pointer;
  opacity: 0.85;
  font-size: 18px;
  transition:
    background 0.2s ease,
    opacity 0.2s ease;
}

.collapse-btn:hover {
  opacity: 1;
  background: color-mix(in srgb, var(--header-text-color) 12%, transparent);
}

.header-right {
  float: right;
  padding-right: 50px;
}

.header-user-con {
  display: flex;
  height: 70px;
  align-items: center;
}

.btn-icon {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 34px;
  height: 34px;
  margin: 0 4px;
  border-radius: 10px;
  color: var(--header-text-color);
  font-size: 19px;
  cursor: pointer;
  transition:
    background 0.2s ease,
    transform 0.2s ease;
}

.btn-icon:hover {
  background: color-mix(in srgb, var(--header-text-color) 12%, transparent);
  transform: translateY(-1px);
}

/* 刷新中的按钮：图标持续旋转，避免重复点击 */
.btn-icon.is-loading {
  pointer-events: none;
}

.btn-icon.is-loading .el-icon {
  animation: refresh-spin 0.8s linear infinite;
}

@keyframes refresh-spin {
  to {
    transform: rotate(360deg);
  }
}

/* 未读角标：轻微扩散呼吸动画 */
.btn-bell-badge {
  position: absolute;
  right: 6px;
  top: 6px;
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #f56c6c;
  animation: bell-ping 2.4s cubic-bezier(0, 0, 0.2, 1) infinite;
}

@keyframes bell-ping {
  0% {
    box-shadow: 0 0 0 0 rgba(245, 108, 108, 0.55);
  }
  60%,
  100% {
    box-shadow: 0 0 0 7px rgba(245, 108, 108, 0);
  }
}

.user-avator {
  margin: 0 10px 0 16px;
  box-shadow: 0 0 0 2px
    color-mix(in srgb, var(--el-color-primary) 60%, transparent);
}

.el-dropdown-link {
  display: flex;
  align-items: center;
  padding: 6px 12px;
  border-radius: 10px;
  color: var(--header-text-color);
  cursor: pointer;
  transition: background 0.2s ease;
}

.el-dropdown-link:hover {
  background: color-mix(in srgb, var(--header-text-color) 12%, transparent);
}

.el-dropdown-menu__item {
  text-align: center;
}

/* 界面设置抽屉 */
.setting-section {
  margin-bottom: 8px;
  font-size: 12px;
  letter-spacing: 1px;
  color: var(--el-text-color-secondary);
}

.setting-section--gap {
  margin-top: 24px;
}

.setting-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 14px 0;
  border-bottom: 1px solid var(--el-border-color-lighter);
}

.setting-name {
  font-size: 14px;
  color: var(--el-text-color-primary);
}

.setting-desc {
  margin-top: 4px;
  font-size: 12px;
  color: var(--el-text-color-secondary);
}
</style>
