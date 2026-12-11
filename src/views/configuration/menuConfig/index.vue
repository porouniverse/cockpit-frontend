<template>
  <fac-layout :refresh="refreshAll">
    <div class="menu-config">
      <menu-tree
        ref="treeRef"
        class="menu-config__tree"
        :data="allMenus"
        :loading="treeLoading"
        :linkage="linkage"
        :no-permission="!canPageAll"
        @update:linkage="handleLinkageChange"
        @select="handleTreeSelect"
        @refresh="refreshAll"
      />
      <menu-table
        ref="tableRef"
        class="menu-config__table"
        :all-menus="allMenus"
        :subtree-codes="subtreeCodes"
        @changed="refreshAll"
      />
    </div>
  </fac-layout>
</template>

<script setup lang="ts">
import { computed, onMounted, ref, watch } from "vue";
import FacLayout from "@/components/fac-layout.vue";
import { usePermission } from "@/hooks/usePermission";
import { pageAllMenus, type CptFrontendMenuVO } from "@/api/cptFrontendMenu";
import { MENU_PERM, type MenuTreeNode } from "./utils";
import MenuTree from "./components/menu-tree.vue";
import MenuTable from "./components/menu-table.vue";

/**
 * 菜单配置页（cpt_frontend_menu）
 * - 左侧：全量菜单树，可开关「点击联动筛选」
 * - 右侧：搜索 + 表格 + 分页 + 新增/批量删除/导入/导出/模板
 * 数据只有一处来源：pageAll 拉全量给树，同时作为树筛选模式的本地数据；
 * 任何写操作成功都会 refreshAll，保证「树与表格实时一致」。
 */
const { has } = usePermission();

const allMenus = ref<CptFrontendMenuVO[]>([]);
const treeLoading = ref(false);
const linkage = ref(true);
const subtreeCodes = ref<string[] | null>(null);

const treeRef = ref<any>();
const tableRef = ref<any>();

const canPageAll = computed(() => has(MENU_PERM.pageAll));

// 全量菜单：树结构、父级下拉、树筛选都依赖它
const fetchAll = async () => {
  if (!canPageAll.value) {
    allMenus.value = [];
    return;
  }
  treeLoading.value = true;
  try {
    const res = await pageAllMenus({});
    allMenus.value = res.list || [];
  } catch (e) {
    allMenus.value = [];
  } finally {
    treeLoading.value = false;
  }
};

const refreshAll = async () => {
  await Promise.all([
    fetchAll(),
    tableRef.value ? tableRef.value.reload() : null,
  ]);
};

const handleTreeSelect = (
  payload: { node: MenuTreeNode; codes: string[] } | null,
) => {
  subtreeCodes.value = payload ? payload.codes : null;
};

const handleLinkageChange = (value: boolean) => {
  linkage.value = value;
};

// 关掉联动时，清掉已有筛选与树上的选中高亮
watch(linkage, (value) => {
  if (value) return;
  if (treeRef.value) {
    treeRef.value.clearSelection();
  } else {
    subtreeCodes.value = null;
  }
});

onMounted(() => {
  fetchAll();
});
</script>

<style scoped>
.menu-config {
  display: grid;
  grid-template-columns: 360px minmax(0, 1fr);
  gap: 14px;
  align-items: stretch;
  min-height: 100%;
}

.menu-config__tree,
.menu-config__table {
  min-width: 0;
}
</style>
