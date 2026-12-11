<template>
  <fac-card class="menu-tree">
    <template #header>
      <span class="menu-tree__title">
        {{ t("menuConfig.tree.title") }}
        <em class="menu-tree__count">{{
          t("menuConfig.tree.nodeCount", { n: nodeCount })
        }}</em>
      </span>
    </template>
    <template #extra>
      <div class="menu-tree__actions">
        <el-button
          text
          circle
          size="small"
          :title="t('menuConfig.tree.expandAll')"
          @click="setExpandAll(true)"
        >
          <el-icon><Expand /></el-icon>
        </el-button>
        <el-button
          text
          circle
          size="small"
          :title="t('menuConfig.tree.collapseAll')"
          @click="setExpandAll(false)"
        >
          <el-icon><Fold /></el-icon>
        </el-button>
        <el-button
          text
          circle
          size="small"
          :title="t('menuConfig.tree.refresh')"
          :loading="loading"
          @click="emit('refresh')"
        >
          <el-icon v-if="!loading"><Refresh /></el-icon>
        </el-button>
      </div>
    </template>

    <div class="menu-tree__body">
      <el-input
        v-model="filterText"
        class="menu-tree__filter"
        size="small"
        clearable
        :disabled="noPermission"
        :placeholder="t('menuConfig.tree.filterPlaceholder')"
      >
        <template #prefix>
          <el-icon><Search /></el-icon>
        </template>
      </el-input>

      <div class="menu-tree__switch">
        <el-switch v-model="linkage" size="small" :disabled="noPermission" />
        <span class="menu-tree__switch-label">{{
          t("menuConfig.tree.linkage")
        }}</span>
      </div>

      <div v-if="activeNode" class="menu-tree__active">
        <el-tag
          type="primary"
          size="small"
          effect="light"
          closable
          @close="clearSelection"
        >
          {{ t("menuConfig.tree.filterActive", { name: activeNode.menuName }) }}
        </el-tag>
      </div>

      <div v-loading="loading" class="menu-tree__scroll">
        <el-empty
          v-if="noPermission"
          :description="t('menuConfig.tree.noPermission')"
          :image-size="70"
        />
        <el-empty
          v-else-if="!treeData.length"
          :description="t('menuConfig.tree.empty')"
          :image-size="70"
        />
        <el-tree
          v-else
          :key="treeKey"
          ref="treeRef"
          :data="treeData"
          node-key="menuCode"
          :props="treeProps"
          :default-expand-all="expandAll"
          :expand-on-click-node="false"
          :highlight-current="true"
          :current-node-key="selectedCode || undefined"
          :filter-node-method="filterNode"
          @node-click="handleNodeClick"
        >
          <template #default="{ data }">
            <span class="tree-node" :class="{ 'is-dir': data.menuType === 'DIR' }">
              <span class="tree-node__type">{{
                data.menuType === "DIR"
                  ? t("menuConfig.tree.dirTag")
                  : t("menuConfig.tree.pageTag")
              }}</span>
              <span class="tree-node__name">{{ data.menuName }}</span>
              <span class="tree-node__code">{{ data.menuCode }}</span>
              <span class="tree-node__sort">{{ data.sortOrder }}</span>
            </span>
          </template>
        </el-tree>
      </div>
    </div>
  </fac-card>
</template>

<script setup lang="ts">
import { computed, nextTick, ref, watch } from "vue";
import { Expand, Fold, Refresh, Search } from "@element-plus/icons-vue";
import FacCard from "@/components/fac-card.vue";
import { useTranslate } from "@/hooks/useTranslate";
import type { CptFrontendMenuVO } from "@/api/cptFrontendMenu";
import {
  buildMenuTree,
  collectSubtreeCodes,
  type MenuTreeNode,
} from "../utils";

const props = defineProps<{
  // 全量菜单（父组件用 pageAll 拉取，树和父级选择器共用同一份数据）
  data: CptFrontendMenuVO[];
  loading?: boolean;
  // 点击节点是否联动右侧表格筛选
  linkage?: boolean;
  // 无 pageAll 权限时只展示空态提示
  noPermission?: boolean;
}>();

const emit = defineEmits<{
  (e: "update:linkage", value: boolean): void;
  (e: "select", payload: { node: MenuTreeNode; codes: string[] } | null): void;
  (e: "refresh"): void;
}>();

const { t } = useTranslate();

const treeRef = ref<any>();
const filterText = ref("");
const expandAll = ref(true);
// 展开/收起靠重挂载实现（el-tree 的 default-expand-all 只在初始化生效）
const treeKey = ref(0);
const selectedCode = ref<string | null>(null);

const treeProps = { children: "children", label: "menuName" };

// 联动开关双向绑定给父组件
const linkage = computed({
  get: () => !!props.linkage,
  set: (value: boolean) => emit("update:linkage", value),
});

// 按 menuParentCode 归并成树：孤儿节点（父级被删）提升为根，同级按 sortOrder 升序
const treeData = computed<MenuTreeNode[]>(() => buildMenuTree(props.data));

const nodeCount = computed(() => props.data.length);

// 当前筛选节点（用于顶部标签）
const activeNode = computed(() =>
  selectedCode.value
    ? props.data.find((item) => item.menuCode === selectedCode.value) || null
    : null,
);

// 收集节点自身 + 所有后代的 menuCode，用于「含子级」筛选
const collectCodes = (node: MenuTreeNode): string[] =>
  collectSubtreeCodes(props.data, node.menuCode);

const filterNode = (value: string, data: MenuTreeNode): boolean => {
  const keyword = value.trim().toLowerCase();
  if (!keyword) return true;
  return (
    data.menuName.toLowerCase().indexOf(keyword) !== -1 ||
    data.menuCode.toLowerCase().indexOf(keyword) !== -1 ||
    (data.routeName || "").toLowerCase().indexOf(keyword) !== -1
  );
};

watch(filterText, (value) => {
  treeRef.value?.filter(value || "");
});

watch(
  () => props.data,
  () => {
    // 数据重建后清掉失效的选中态
    if (selectedCode.value && !props.data.some((i) => i.menuCode === selectedCode.value)) {
      clearSelection();
    }
  },
);

const setExpandAll = (value: boolean) => {
  expandAll.value = value;
  treeKey.value += 1;
};

const handleNodeClick = (data: MenuTreeNode) => {
  // 联动关闭时只高亮，不改右侧筛选
  if (!props.linkage) return;
  if (selectedCode.value === data.menuCode) {
    clearSelection();
    return;
  }
  selectedCode.value = data.menuCode;
  emit("select", { node: data, codes: collectCodes(data) });
};

function clearSelection() {
  selectedCode.value = null;
  emit("select", null);
  nextTick(() => treeRef.value?.setCurrentKey(null));
}

defineExpose({ clearSelection });
</script>

<style scoped>
.menu-tree {
  display: flex;
  flex-direction: column;
  /* 与右侧表格卡片同高，树内部滚动 */
  height: 100%;
  min-height: 560px;
}

.menu-tree__title {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  color: var(--cpt-strong);
  font-size: 15px;
  font-weight: 600;
}

.menu-tree__count {
  color: var(--cpt-muted);
  font-size: 12px;
  font-style: normal;
  font-weight: 400;
}

.menu-tree__actions {
  display: flex;
  align-items: center;
  gap: 2px;
}

.menu-tree__body {
  display: flex;
  flex-direction: column;
  gap: 10px;
  height: 100%;
  min-height: 0;
  padding: 12px 12px 14px;
  box-sizing: border-box;
}

.menu-tree__filter {
  flex: none;
}

.menu-tree__switch {
  display: flex;
  flex: none;
  align-items: center;
  gap: 8px;
}

.menu-tree__switch-label {
  font-size: 12px;
  color: var(--cpt-muted);
}

.menu-tree__active {
  flex: none;
}

.menu-tree__scroll {
  flex: 1;
  min-height: 0;
  max-height: 620px;
  overflow: auto;
  padding-right: 2px;
}

.tree-node {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  width: 100%;
  min-width: 0;
  padding-right: 8px;
  font-size: 13px;
  color: var(--cpt-table-text);
}

.tree-node__type {
  flex: none;
  padding: 0 5px;
  border-radius: 4px;
  font-size: 11px;
  line-height: 18px;
  color: var(--cpt-muted);
  background: color-mix(in srgb, var(--cpt-border) 55%, transparent);
}

.tree-node.is-dir .tree-node__type {
  color: var(--el-color-primary);
  background: color-mix(in srgb, var(--el-color-primary) 14%, transparent);
}

.tree-node__name {
  flex: 1 1 auto;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: var(--cpt-strong);
}

.tree-node__code {
  flex: none;
  font-family: "SFMono-Regular", Consolas, monospace;
  font-size: 11px;
  color: var(--cpt-muted);
}

.tree-node__sort {
  flex: none;
  min-width: 22px;
  text-align: right;
  font-size: 11px;
  color: var(--cpt-muted);
}

:deep(.el-tree) {
  --el-tree-node-hover-bg-color: var(--cpt-table-hover-bg);
  background: transparent;
  color: var(--cpt-table-text);
}

:deep(.el-tree-node__content) {
  height: 32px;
  border-radius: 6px;
}

:deep(.el-tree-node.is-current > .el-tree-node__content) {
  background: color-mix(in srgb, var(--el-color-primary) 14%, transparent);
}
</style>
