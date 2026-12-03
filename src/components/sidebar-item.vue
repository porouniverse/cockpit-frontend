<template>
  <el-sub-menu v-if="item.type === 'directory'" :index="item.index">
    <template #title>
      <el-icon v-if="item.icon">
        <component :is="item.icon"></component>
      </el-icon>
      <span>{{ item.title }}</span>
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
    <template #title>{{ item.title }}</template>
  </el-menu-item>
</template>

<script setup lang="ts">
import type { MenuItem } from "@/types/menu";

defineProps<{ item: MenuItem }>();
</script>
