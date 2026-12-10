<template>
  <el-table v-bind="$attrs" class="fac-table">
    <slot></slot>
  </el-table>
</template>

<script setup lang="ts">
// el-table 的薄封装：只收拢驾驶舱配色和单元格间距，
// 其余属性（data 等）和插槽原样透传，用法与 el-table 一致
defineOptions({ inheritAttrs: false });
</script>

<style scoped>
.fac-table {
  /* 表格变量对齐 cpt 令牌，随日/夜主题切换 */
  --el-table-bg-color: transparent;
  --el-table-tr-bg-color: transparent;
  --el-table-header-bg-color: var(--cpt-table-head-bg);
  --el-table-border-color: color-mix(
    in srgb,
    var(--cpt-border) 70%,
    transparent
  );
  --el-table-text-color: var(--cpt-table-text);
  --el-table-header-text-color: var(--cpt-muted);
  --el-table-row-hover-bg-color: var(--cpt-table-hover-bg);
  font-size: 13px;
  background: transparent;
}

.fac-table :deep(th.el-table__cell) {
  padding: 10px 0;
  font-size: 13px;
  font-weight: bold;
}

.fac-table :deep(td.el-table__cell) {
  padding: 12px 0;
}

.fac-table :deep(.el-table__inner-wrapper::before) {
  display: none;
}
</style>
