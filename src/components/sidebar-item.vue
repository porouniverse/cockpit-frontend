<template>
  <el-sub-menu v-if="item.type === 'directory'" :index="item.index">
    <template #title>
      <el-icon v-if="item.icon">
        <component :is="item.icon"></component>
      </el-icon>
      <span>{{ label }}</span>
    </template>
    <sidebar-item
      v-for="child in item.children"
      :key="child.index"
      :item="child"
    ></sidebar-item>
  </el-sub-menu>
  <el-menu-item v-else :index="item.index">
    <el-icon v-if="item.icon">
      <component :is="item.icon"></component>
    </el-icon>
    <template #title>{{ label }}</template>
  </el-menu-item>
</template>

<script setup lang="ts">
import { computed } from "vue";
import { useTranslate } from "@/hooks/useTranslate";
import type { MenuItem } from "@/types/menu";

const props = defineProps<{ item: MenuItem }>();

const { t, te } = useTranslate();
// 菜单文案优先取 sidebar 语言包；没有对应 key 的菜单回退为配置里的 title
const label = computed(() => {
  const key = `sidebar.${props.item.id}`;
  return te(key) ? t(key) : props.item.title;
});
</script>
