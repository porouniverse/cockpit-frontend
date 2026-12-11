<template>
  <div class="placeholder">
    <el-empty :description="`「${title}」页面还未实现`">
      <template #description>
        <p class="placeholder__title">「{{ title }}」页面还未实现</p>
        <p class="placeholder__path">{{ route.path }}</p>
      </template>
    </el-empty>
  </div>
</template>

<script setup lang="ts">
import { computed } from "vue";
import { useRoute } from "vue-router";

// 接口菜单指向的 componentPath 在 views 里不存在时，统一落到这里
const route = useRoute();
const title = computed(() => (route.meta.title as string) || "该菜单");
</script>

<style scoped>
.placeholder {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 100%;
  border-radius: 5px;
  background: var(--box-bg-color);
  border: 1px dashed var(--border-color-base);
}

.placeholder__title {
  font-size: 15px;
  color: var(--page-text-color);
}

.placeholder__path {
  margin-top: 6px;
  font-size: 12px;
  color: var(--cpt-muted);
}
</style>
