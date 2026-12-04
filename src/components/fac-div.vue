<template>
  <div ref="rootRef" class="fac-div">
    <div class="fac-div__actions">
      <el-button circle text title="返回" @click="goBack">
        <el-icon><ArrowLeft /></el-icon>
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
    <slot></slot>
  </div>
</template>

<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from "vue";
import { useRouter } from "vue-router";

const router = useRouter();
const rootRef = ref<HTMLElement | null>(null);
const isFullscreen = ref(false);

// 返回上一级路由
const goBack = () => {
  if (window.history.length > 1) {
    router.back();
  } else {
    router.push("/");
  }
};

const sync = () => {
  isFullscreen.value = !!document.fullscreenElement;
};

const toggleFullscreen = async () => {
  try {
    if (document.fullscreenElement) {
      await document.exitFullscreen();
    } else {
      // 只全屏页面内容区，不包含菜单和导航
      await rootRef.value?.requestFullscreen();
    }
  } catch (e) {
    console.warn("fullscreen failed:", e);
  }
};

onMounted(() => {
  sync();
  document.addEventListener("fullscreenchange", sync);
});

onBeforeUnmount(() => {
  document.removeEventListener("fullscreenchange", sync);
  if (document.fullscreenElement === rootRef.value) {
    document.exitFullscreen().catch(() => {});
  }
});
</script>

<style scoped>
.fac-div {
  position: relative;
  min-height: 100%;
}

/* 进入全屏后铺满屏幕，保留页面内边距和滚动 */
.fac-div:fullscreen {
  padding: 20px;
  overflow: auto;
  background: #eef0fc;
  box-sizing: border-box;
}

.fac-div__actions {
  position: absolute;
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
  background: rgba(255, 255, 255, 0.534);
  backdrop-filter: blur(6px);
  border-bottom: 1px solid rgba(0, 0, 0, 0.06);
}

/* 鼠标悬停在操作栏热区上时才显示 */
.fac-div__actions:hover,
.fac-div__actions:focus-within {
  opacity: 1;
}

/* 全屏时保持可见，避免隐藏后找不到退出按钮 */
.fac-div:fullscreen .fac-div__actions {
  opacity: 1;
}
</style>
