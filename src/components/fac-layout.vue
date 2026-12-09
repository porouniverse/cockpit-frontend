<template>
  <div class="fac-div" :class="{ 'fac-div--fullscreen': isFullscreen }">
    <div class="fac-div__actions">
      <el-button circle text title="返回" @click="goBack">
        <el-icon><ArrowLeft /></el-icon>
      </el-button>
      <div class="fac-div__actions-right">
        <el-button
          v-if="refresh"
          circle
          text
          title="刷新本页数据"
          :loading="refreshing"
          @click="handleRefresh"
        >
          <el-icon v-if="!refreshing"><Refresh /></el-icon>
        </el-button>
        <el-button
          circle
          text
          :title="isFullscreen ? '退出全屏' : '全屏'"
          @click="toggleFullscreen"
        >
          <el-icon>
            <ScaleToOriginal v-if="isFullscreen" />
            <FullScreen v-else />
          </el-icon>
        </el-button>
      </div>
    </div>
    <slot></slot>
  </div>
</template>

<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from "vue";
import { useRouter } from "vue-router";
import { refitApp } from "@/utils/autofit";

const router = useRouter();

// 刷新按钮只负责触发和 loading 状态，具体刷新哪些接口由使用页面传入；
// 传了 refresh 才显示按钮，避免出现点了没反应的按钮
const props = defineProps<{
  refresh?: () => unknown | Promise<unknown>;
}>();

const refreshing = ref(false);

const handleRefresh = async () => {
  if (!props.refresh || refreshing.value) return;
  refreshing.value = true;
  try {
    await props.refresh();
  } finally {
    refreshing.value = false;
  }
};

// 是否处于全屏状态：同时控制「浏览器全屏」和「页内铺满」
const isFullscreen = ref(false);

// 返回上一级路由
const goBack = () => {
  if (window.history.length > 1) {
    router.back();
  } else {
    router.push("/");
  }
};

// 进入全屏：
// 1) 立即给本组件加 class，让内容区铺满（隐藏菜单、导航），这一步不依赖浏览器 API；
// 2) 再请求整个页面（documentElement）进入浏览器全屏，效果类似 F11，会隐藏浏览器自身的地址栏/标签页。
//    注意全屏对象是 <html>，本组件仍在 #app 内部，autofit 对 #app 的缩放（含浏览器缩放校正）继续生效，
//    不需要再切换 autofit 的缩放目标。
const enterFullscreen = () => {
  isFullscreen.value = true;
  document.documentElement.requestFullscreen().catch((e) => {
    // 部分内置浏览器（如 Qoder 浏览器面板）会静默拦截全屏请求：
    // 此时保留页内铺满效果，浏览器全屏不生效，不影响内容区铺满和缩放校正。
    console.warn("browser fullscreen failed, keep in-page fill:", e);
  });
};

// 退出全屏：先取消页内铺满，再退出浏览器全屏（若当前确实在浏览器全屏中）
const exitFullscreen = () => {
  isFullscreen.value = false;
  if (document.fullscreenElement) {
    document.exitFullscreen().catch(() => {});
  }
};

// 根据当前状态切换全屏
const toggleFullscreen = () => {
  if (isFullscreen.value) {
    exitFullscreen();
  } else {
    enterFullscreen();
  }
};

// 浏览器全屏被 Esc 或系统操作退出时，同步取消页内铺满，
// 避免出现「浏览器已退出全屏但菜单仍被遮住」的状态
const handleFullscreenChange = () => {
  if (!document.fullscreenElement) {
    isFullscreen.value = false;
  }
  // 全屏切换的浏览器动画期间 resize 可能取到中间视口尺寸，动画结束后又不再补发，
  // 导致缩放比例滞后（内容铺不满屏幕）。这里立即补一次、动画结束后再补一次，
  // 让 autofit 按动画结束后的最终视口重新计算。
  refitApp();
  setTimeout(refitApp, 400);
};

// 浏览器全屏请求失败（如内置浏览器）时，Esc 由这里负责退出页内铺满
const handleKeydown = (event: KeyboardEvent) => {
  if (event.key === "Escape" && isFullscreen.value) {
    exitFullscreen();
  }
};

onMounted(() => {
  document.addEventListener("fullscreenchange", handleFullscreenChange);
  window.addEventListener("keydown", handleKeydown);
});

onBeforeUnmount(() => {
  document.removeEventListener("fullscreenchange", handleFullscreenChange);
  window.removeEventListener("keydown", handleKeydown);

  // 全屏状态下切走页面时退出浏览器全屏，避免把全屏状态带到别的页面；
  // 退出后视口从整屏变回窗口大小，稍后再补一次适配（此时上面的事件监听已移除）
  if (document.fullscreenElement) {
    document.exitFullscreen().catch(() => {});
    setTimeout(refitApp, 400);
  }
});

// 说明：之前的「原生全屏 + 切换 autofit 缩放目标」方案已移除。
// 那时全屏对象是本组件，位于 top layer，祖先 #app 的 transform 无效，只能给全屏元素单独做适配；
// 现在全屏对象是 <html>，#app 仍是它的普通子节点，autofit 缩放 #app 即可，无需切换目标。
</script>

<style scoped>
.fac-div {
  position: relative;
  min-height: 100%;
}

/* 全屏铺满：#app 带有 autofit 的 transform，fixed 的包含块就是 #app，
   inset: 0 正好覆盖整个可视区域；元素仍在 #app 内部，缩放会一并生效 */
.fac-div--fullscreen {
  position: fixed;
  inset: 0;
  z-index: 3000;
  padding: 20px;
  overflow: auto;
  background: var(--page-bg-color);
  box-sizing: border-box;
  min-height: 0;
}

.fac-div__actions {
  /* position: absolute; */
  position: sticky;
  top: 0;
  right: 0;
  left: 0;
  z-index: 10;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 4px 8px;
  opacity: 0;
  transition: opacity 0.25s ease;
  background: color-mix(in srgb, var(--box-bg-color) 72%, transparent);
  backdrop-filter: blur(6px);
  border-bottom: 1px solid
    color-mix(in srgb, var(--page-text-color) 8%, transparent);
}

/* 鼠标悬停，或用键盘（Tab）聚焦到操作栏内的按钮时才显示。
   这里用 :has(:focus-visible) 而不是 :focus-within：
   鼠标点击按钮后按钮会保留焦点，:focus-within 会一直成立，
   导致退出全屏后操作栏再也不消失；:focus-visible 只在键盘聚焦时匹配。 */
.fac-div__actions:hover,
.fac-div__actions:has(:focus-visible) {
  opacity: 1;
}

/* 全屏时保持可见，避免隐藏后找不到退出按钮 */
.fac-div--fullscreen .fac-div__actions {
  opacity: 1;
}

.fac-div__actions-right {
  display: flex;
  align-items: center;
}

/* 内容区容器：保证 v-loading 能铺满 */
.fac-div__body {
  min-height: 100%;
}

/* loading 图标旋转动画 */
.fac-loading-spin {
  animation: fac-spin 1s linear infinite;
}

@keyframes fac-spin {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}
</style>
