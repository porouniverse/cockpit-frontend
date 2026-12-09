<template>
  <div class="fac-card" :class="{ 'fac-card--hoverable': hoverable }">
    <div v-if="title || $slots.header || $slots.extra" class="fac-card__header">
      <slot name="header">
        <span class="fac-card__title">{{ title }}</span>
      </slot>
      <slot name="extra" />
    </div>
    <div class="fac-card__body">
      <slot></slot>
    </div>
  </div>
</template>

<script setup lang="ts">
withDefaults(
  defineProps<{
    title?: string;
    hoverable?: boolean; //加入后鼠标移动时会显示高亮光带
  }>(),
  {
    hoverable: false,
  },
);
</script>

<style scoped>
.fac-card {
  position: relative;
  /* 形成独立层叠上下文，让 ::after 的微光垫在内容之下、底色之上 */
  isolation: isolate;
  display: flex;
  flex-direction: column;
  min-width: 0;
  min-height: 0;
  box-sizing: border-box;
  background: var(--cpt-panel-bg);
  /* 边框掺一点主色，比纯灰边更有质感 */
  border: 1px solid
    color-mix(in srgb, var(--cpt-border) 80%, var(--el-color-primary) 20%);
  border-radius: 10px;
  color: var(--page-text-color);
  box-shadow:
    0 1px 2px color-mix(in srgb, #000 4%, transparent),
    0 8px 20px -12px color-mix(in srgb, #000 18%, transparent);
  transition:
    transform 0.25s ease,
    border-color 0.25s ease,
    box-shadow 0.25s ease;
}

/* 顶部高亮光带已停用：边框四周保持同色，不做局部提亮。需要时可恢复 */
/*
.fac-card::before {
  content: "";
  position: absolute;
  top: 0;
  left: 14px;
  right: 14px;
  height: 2px;
  border-radius: 0 0 2px 2px;
  background: linear-gradient(
    90deg,
    transparent,
    color-mix(in srgb, var(--el-color-primary) 60%, var(--cpt-border)) 30%,
    color-mix(in srgb, var(--el-color-primary) 60%, var(--cpt-border)) 70%,
    transparent
  );
  opacity: 0.5;
  pointer-events: none;
  transition: opacity 0.25s ease;
}
*/

/* 角落微光：右上为主、左下为辅，给面板一点纵深 */
.fac-card::after {
  content: "";
  position: absolute;
  inset: 0;
  z-index: -1;
  border-radius: inherit;
  background:
    radial-gradient(
      120px 80px at 100% 0,
      color-mix(in srgb, var(--el-color-primary) 10%, transparent),
      transparent 70%
    ),
    radial-gradient(
      160px 100px at 0 100%,
      color-mix(in srgb, var(--el-color-primary) 6%, transparent),
      transparent 70%
    );
  pointer-events: none;
}

.fac-card--hoverable:hover {
  transform: translateY(-2px);
  border-color: color-mix(
    in srgb,
    var(--cpt-border) 45%,
    var(--el-color-primary) 55%
  );
  box-shadow:
    0 2px 4px color-mix(in srgb, #000 5%, transparent),
    0 16px 30px -14px color-mix(in srgb, #000 28%, transparent);
}

/* 光带停用后，悬停也不再提亮顶部 */
/*
.fac-card--hoverable:hover::before {
  opacity: 0.8;
}
*/

.fac-card__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 12px 18px;
  border-bottom: 1px solid
    color-mix(in srgb, var(--cpt-border) 70%, transparent);
}

.fac-card__title {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  color: var(--cpt-strong);
  font-size: 15px;
  font-weight: 600;
  letter-spacing: 0.3px;
}

/* 标题左侧主色竖条 */
.fac-card__title::before {
  content: "";
  width: 3px;
  height: 14px;
  border-radius: 2px;
  background: linear-gradient(
    180deg,
    var(--el-color-primary),
    color-mix(in srgb, var(--el-color-primary) 40%, transparent)
  );
}

.fac-card__body {
  flex: 1;
  min-height: 0;
  /* padding: var(--cpt-card-pad, 16px 18px); */
  box-sizing: border-box;
}
</style>
