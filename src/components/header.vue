<template>
  <div class="header">
    <!-- 折叠按钮 -->
    <div class="header-left">
      <div class="brand">
        <img class="logo" src="../assets/img/logo.svg" alt="" />
      </div>
      <div class="web-title">
        <span class="web-title__name">{{ t("header.title") }}</span>
        <span class="web-title__sub">{{ t("header.subtitle") }}</span>
      </div>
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
      <!-- 实时时间 -->
      <div class="header-clock">
        <span class="header-clock__date">{{ clockDate }}</span>
        <span class="header-clock__time">{{ clockTime }}</span>
      </div>
      <span class="header-divider"></span>
      <div class="header-user-con">
        <div class="btn-icon" @click="toggleLang()">
          <el-tooltip
            effect="dark"
            :content="t('header.switchLang')"
            placement="bottom"
          >
            <span class="lang-switch">{{ lang === "en" ? "中" : "EN" }}</span>
          </el-tooltip>
        </div>
        <div class="btn-icon" @click="router.push('/theme')">
          <el-tooltip
            effect="dark"
            :content="t('header.theme')"
            placement="bottom"
          >
            <el-icon :size="20"><Brush /></el-icon>
          </el-tooltip>
        </div>
        <!-- 消息中心 -->
        <!-- <div class="btn-icon" @click="router.push('/ucenter')">
          <el-tooltip
            effect="dark"
            :content="
              message ? t('header.unread', { n: message }) : t('header.messages')
            "
            placement="bottom"
          >
            <el-icon :size="20"><Bell /></el-icon>
          </el-tooltip>
          <span class="btn-bell-badge" v-if="message"></span>
        </div> -->
        <div class="btn-icon" @click="setFullScreen">
          <el-tooltip
            effect="dark"
            :content="
              isFullScreen ? t('header.exitFullscreen') : t('header.fullscreen')
            "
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
          <el-tooltip
            effect="dark"
            :content="t('header.refresh')"
            placement="bottom"
          >
            <el-icon :size="20"><Refresh /></el-icon>
          </el-tooltip>
        </div>
        <!-- 界面设置 -->
        <div class="btn-icon" @click="settingsVisible = true">
          <el-tooltip
            effect="dark"
            :content="t('header.settings')"
            placement="bottom"
          >
            <el-icon :size="20"><Setting /></el-icon>
          </el-tooltip>
        </div>
        <span class="header-divider"></span>
        <!-- 用户区 -->
        <div class="user-block">
          <el-avatar class="user-avator" :size="30" :src="imgurl" />
          <el-dropdown
            class="user-name"
            trigger="click"
            @command="handleCommand"
          >
            <span class="el-dropdown-link">
              {{ username }}
              <el-icon class="el-icon--right">
                <arrow-down />
              </el-icon>
            </span>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item command="user">{{
                  t("header.profile")
                }}</el-dropdown-item>
                <el-dropdown-item divided command="loginout">{{
                  t("header.logout")
                }}</el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </div>
      </div>
    </div>
    <el-drawer
      v-model="settingsVisible"
      :title="t('header.settings')"
      direction="rtl"
      size="300px"
      class="settings-drawer"
      append-to-body
    >
      <div class="setting-section">{{ t("header.sectionTheme") }}</div>
      <div class="setting-row">
        <div>
          <div class="setting-name">{{ t("header.themeMode") }}</div>
          <div class="setting-desc">{{ t("header.themeModeDesc") }}</div>
        </div>
        <el-switch
          ref="themeSwitchRef"
          v-model="isDark"
          inline-prompt
          :active-text="t('header.nightShort')"
          :inactive-text="t('header.dayShort')"
        />
      </div>
      <div class="setting-section setting-section--gap">
        {{ t("header.sectionLayout") }}
      </div>
      <div class="setting-row">
        <div>
          <div class="setting-name">{{ t("header.sidebar") }}</div>
          <div class="setting-desc">{{ t("header.sidebarDesc") }}</div>
        </div>
        <el-switch v-model="layout.sidebarVisible" />
      </div>
      <div class="setting-row">
        <div>
          <div class="setting-name">{{ t("header.tabs") }}</div>
          <div class="setting-desc">{{ t("header.tabsDesc") }}</div>
        </div>
        <el-switch v-model="layout.tabsVisible" />
      </div>
    </el-drawer>
  </div>
</template>
<script setup lang="ts">
import { computed, onMounted, onBeforeUnmount, ref, watch } from "vue";
import { useSidebarStore } from "../store/sidebar";
import { useLayoutStore } from "../store/layout";
import { useThemeStore } from "../store/theme";
import { useRouter } from "vue-router";
import { ElMessage } from "element-plus";
// import imgurl from "../assets/img/img.jpg";
import { useTranslate } from "@/hooks/useTranslate";
import { useUserStore } from "@/store/user";
import { useMenuStore } from "@/store/menu";
import { faccockpitlogout } from "@/api/login";

const userStore = useUserStore();
const { t, lang, toggleLang } = useTranslate();

// 头像取 store getter：user-info 缺失（如 token 失效/登出）时返回空，不会让 setup 崩掉
const imgurl = computed(() => userStore.avatar);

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
const handleCommand = async (command: string) => {
  if (command == "loginout") {
    const res = await faccockpitlogout({});
    console.log("res  ----->  ", res);
    if (res.code == 0 && res.message == "ok") {
      userStore.clearLogin();
      // 清掉内存里的导航，下次登录按新账号重新拉取。
      // 已注册的动态路由不摘：守卫只放行 menuPaths 里的路径，
      // 残留路由既进不去也不会出现在侧边栏（换账号不会串菜单）。
      useMenuStore().reset();
      localStorage.removeItem("theme-mode");
      router.push("/login");
    }
  } else if (command == "user") {
    // 个人中心的真实路径由后端拼（当前是 /extra/ucenter），不能硬编码成 /ucenter
    const path = useMenuStore().pathOfRouteName("ucenter");
    if (path) {
      router.push(path);
    } else {
      ElMessage.warning("当前账号没有个人中心菜单");
    }
  }
};

// 刷新页面：先转 400ms 给用户反馈，再整页重载
const refreshing = ref(false);
const refreshPage = () => {
  if (refreshing.value) return;
  refreshing.value = true;
  setTimeout(() => window.location.reload(), 400);
};

// 实时时钟：每秒刷新一次
const now = ref(new Date());
const pad = (n: number) => String(n).padStart(2, "0");
const clockDate = computed(
  () =>
    `${now.value.getFullYear()}-${pad(now.value.getMonth() + 1)}-${pad(
      now.value.getDate(),
    )}`,
);
const clockTime = computed(
  () =>
    `${pad(now.value.getHours())}:${pad(now.value.getMinutes())}:${pad(
      now.value.getSeconds(),
    )}`,
);
let clockTimer: number | undefined;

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
  now.value = new Date();
  clockTimer = window.setInterval(() => {
    now.value = new Date();
  }, 1000);
});
onBeforeUnmount(() => {
  document.removeEventListener("fullscreenchange", onFullScreenChange);
  if (clockTimer) window.clearInterval(clockTimer);
});
</script>
<style scoped>
.header {
  position: relative;
  z-index: 100;
  display: flex;
  justify-content: space-between;
  align-items: center;
  box-sizing: border-box;
  width: 100%;
  height: 70px;
  padding: 0 24px 0 20px;
  color: var(--header-text-color);
  /* 半透明底 + 模糊 + 右侧主色微光，比整条大渐变更轻 */
  background:
    radial-gradient(
      640px 140px at 82% -60%,
      color-mix(in srgb, var(--el-color-primary) 20%, transparent),
      transparent 70%
    ),
    color-mix(in srgb, var(--header-bg-color) 88%, transparent);
  backdrop-filter: blur(16px) saturate(1.25);
  border-bottom: 1px solid
    color-mix(in srgb, var(--header-text-color) 8%, transparent);
  box-shadow: 0 12px 32px -28px rgba(0, 0, 0, 0.55);
}

/* 底边主色细线：两端淡出 */
.header::after {
  content: "";
  position: absolute;
  left: 0;
  right: 0;
  bottom: -1px;
  height: 1px;
  background: linear-gradient(
    90deg,
    transparent,
    color-mix(in srgb, var(--el-color-primary) 55%, transparent) 30%,
    color-mix(in srgb, var(--el-color-primary) 55%, transparent) 70%,
    transparent
  );
  pointer-events: none;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 14px;
  height: 100%;
}

/* logo 底座：浅玻璃块 + 主色微光 */
.brand {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 38px;
  height: 38px;
  border-radius: 12px;
  background: linear-gradient(
    145deg,
    color-mix(in srgb, var(--header-text-color) 14%, transparent),
    color-mix(in srgb, var(--header-text-color) 5%, transparent)
  );
  box-shadow:
    inset 0 0 0 1px
      color-mix(in srgb, var(--header-text-color) 12%, transparent),
    0 10px 20px -14px
      color-mix(in srgb, var(--el-color-primary) 85%, transparent);
}

.logo {
  display: block;
  width: 22px;
  height: 22px;
}

.web-title {
  display: flex;
  flex-direction: column;
  line-height: 1.15;
}

.web-title__name {
  font-size: 20px;
  font-weight: 700;
  letter-spacing: 0.8px;
  white-space: nowrap;
}

.web-title__sub {
  margin-top: 3px;
  font-size: 9px;
  letter-spacing: 3px;
  text-transform: uppercase;
  opacity: 0.45;
  white-space: nowrap;
}

.collapse-btn {
  display: flex;
  justify-content: center;
  align-items: center;
  width: 34px;
  height: 34px;
  margin-left: 4px;
  border-radius: 11px;
  cursor: pointer;
  opacity: 0.8;
  font-size: 18px;
  transition:
    background 0.2s ease,
    opacity 0.2s ease,
    transform 0.2s ease;
}

.collapse-btn:hover {
  opacity: 1;
  background: color-mix(in srgb, var(--header-text-color) 10%, transparent);
  transform: translateY(-1px);
}

.header-right {
  display: flex;
  align-items: center;
  height: 100%;
}

.header-user-con {
  display: flex;
  height: 100%;
  align-items: center;
  gap: 2px;
}

.btn-icon {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  margin: 0 2px;
  border-radius: 11px;
  color: var(--header-text-color);
  font-size: 19px;
  cursor: pointer;
  transition:
    background 0.2s ease,
    transform 0.2s ease;
}

.btn-icon:hover {
  background: color-mix(in srgb, var(--header-text-color) 10%, transparent);
  transform: translateY(-1px);
}

.btn-icon:active {
  transform: scale(0.94);
}

.btn-icon:focus-visible {
  outline: 2px solid
    color-mix(in srgb, var(--el-color-primary) 65%, transparent);
  outline-offset: 1px;
}

/* 中英文切换：用文字标识当前目标语言，比图标更直观 */
.lang-switch {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 22px;
  font-size: 13px;
  font-weight: 600;
  letter-spacing: 0;
}

/* 实时时钟：日期在上、时间在下，等宽数字避免跳动 */
.header-clock {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  line-height: 1.1;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}

.header-clock__date {
  font-size: 11px;
  letter-spacing: 0.5px;
  opacity: 0.55;
}

.header-clock__time {
  margin-top: 3px;
  font-size: 16px;
  font-weight: 600;
  letter-spacing: 1px;
  color: color-mix(
    in srgb,
    var(--el-color-primary) 70%,
    var(--header-text-color)
  );
}

@media (max-width: 1200px) {
  .header-clock {
    display: none;
  }
}

/* 工具栏与用户区之间的竖线 */
.header-divider {
  width: 1px;
  height: 20px;
  margin: 0 12px;
  background: color-mix(in srgb, var(--header-text-color) 14%, transparent);
}

/* 用户区整块可点的胶囊，hover 时轻提亮 */
.user-block {
  display: flex;
  align-items: center;
  padding: 3px 6px 3px 0;
  border-radius: 999px;
  transition: background 0.2s ease;
}

.user-block:hover {
  background: color-mix(in srgb, var(--header-text-color) 7%, transparent);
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
  right: 7px;
  top: 7px;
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
  margin: 0 10px 0 12px;
  box-shadow: 0 0 0 2px
    color-mix(in srgb, var(--el-color-primary) 55%, transparent);
}

.el-dropdown-link {
  display: flex;
  align-items: center;
  padding: 6px 10px;
  border-radius: 999px;
  color: var(--header-text-color);
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: background 0.2s ease;
}

.el-dropdown-link:hover {
  background: color-mix(in srgb, var(--header-text-color) 8%, transparent);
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
