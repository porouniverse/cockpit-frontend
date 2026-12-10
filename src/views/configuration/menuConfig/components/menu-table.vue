<template>
  <fac-card class="menu-table">
    <template #header>
      <span class="menu-table__title">{{ t("menuConfig.table.title") }}</span>
    </template>

    <div class="menu-table__body">
      <!-- 查询区 -->
      <el-form
        class="menu-search"
        :model="query"
        inline
        @submit.prevent="handleSearch"
      >
        <el-form-item :label="t('menuConfig.search.menuName')">
          <el-input
            v-model="query.menuName"
            :placeholder="t('menuConfig.search.menuNamePlaceholder')"
            clearable
            class="menu-search__input"
            @keyup.enter="handleSearch"
          />
        </el-form-item>
        <el-form-item :label="t('menuConfig.search.menuCode')">
          <el-input
            v-model="query.menuCode"
            :placeholder="t('menuConfig.search.menuCodePlaceholder')"
            clearable
            class="menu-search__input"
            @keyup.enter="handleSearch"
          />
        </el-form-item>
        <el-form-item :label="t('menuConfig.search.menuType')">
          <el-select
            v-model="query.menuType"
            :placeholder="t('menuConfig.search.menuTypePlaceholder')"
            clearable
            class="menu-search__select"
          >
            <el-option :label="t('menuConfig.type.DIR')" value="DIR" />
            <el-option :label="t('menuConfig.type.PAGE')" value="PAGE" />
          </el-select>
        </el-form-item>
        <el-form-item :label="t('menuConfig.search.routeName')">
          <el-input
            v-model="query.routeName"
            :placeholder="t('menuConfig.search.routeNamePlaceholder')"
            clearable
            class="menu-search__input"
            @keyup.enter="handleSearch"
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" :icon="Search" @click="handleSearch">
            {{ t("menuConfig.search.submit") }}
          </el-button>
          <el-button :icon="RefreshLeft" @click="handleReset">
            {{ t("menuConfig.search.reset") }}
          </el-button>
        </el-form-item>
      </el-form>

      <!-- 工具栏 -->
      <div class="menu-toolbar">
        <div class="menu-toolbar__left">
          <perm-button
            :perm="MENU_PERM.create"
            type="primary"
            :icon="Plus"
            @click="openCreate"
          >
            {{ t("menuConfig.btn.create") }}
          </perm-button>
          <perm-button
            :perm="MENU_PERM.batchDelete"
            :disabled="!selected.length"
            type="danger"
            plain
            :icon="Delete"
            @click="handleBatchDelete"
          >
            {{ t("menuConfig.btn.batchDelete") }}
          </perm-button>
          <span v-if="selected.length" class="menu-toolbar__selected">
            {{ t("menuConfig.table.selected", { n: selected.length }) }}
          </span>
        </div>

        <div class="menu-toolbar__right">
          <perm-button
            :perm="MENU_PERM.import"
            :loading="importing"
            :icon="Upload"
            @click="triggerImport"
          >
            {{ t("menuConfig.btn.import") }}
          </perm-button>
          <perm-button
            :perm="MENU_PERM.export"
            :loading="exporting"
            :icon="Download"
            @click="handleExport"
          >
            {{ t("menuConfig.btn.export") }}
          </perm-button>
          <perm-button
            :perm="MENU_PERM.template"
            :icon="Document"
            @click="handleDownloadTemplate"
          >
            {{ t("menuConfig.btn.template") }}
          </perm-button>
          <input
            ref="fileInputRef"
            type="file"
            accept=".xlsx"
            class="menu-toolbar__file"
            @change="handleFilePicked"
          />
        </div>
      </div>

      <!-- 表格 -->
      <fac-table
        v-loading="loading"
        :data="rows"
        row-key="id"
        :empty-text="t('menuConfig.table.empty')"
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="46" />
        <el-table-column
          prop="menuName"
          :label="t('menuConfig.column.menuName')"
          min-width="150"
          show-overflow-tooltip
        >
          <template #default="{ row }">
            <span class="menu-cell__name">{{ row.menuName }}</span>
          </template>
        </el-table-column>
        <el-table-column
          prop="menuCode"
          :label="t('menuConfig.column.menuCode')"
          width="110"
        >
          <template #default="{ row }">
            <span class="menu-cell__code">{{ row.menuCode }}</span>
          </template>
        </el-table-column>
        <el-table-column
          prop="menuType"
          :label="t('menuConfig.column.menuType')"
          width="88"
        >
          <template #default="{ row }">
            <el-tag
              size="small"
              effect="plain"
              :type="row.menuType === 'DIR' ? 'primary' : 'info'"
            >
              {{ t(`menuConfig.type.${row.menuType}`) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column
          prop="routePath"
          :label="t('menuConfig.column.routePath')"
          min-width="120"
          show-overflow-tooltip
        />
        <el-table-column
          prop="routeName"
          :label="t('menuConfig.column.routeName')"
          min-width="120"
          show-overflow-tooltip
        />
        <el-table-column
          prop="sortOrder"
          :label="t('menuConfig.column.sortOrder')"
          width="70"
          align="center"
        />
        <el-table-column
          prop="isHide"
          :label="t('menuConfig.column.isHide')"
          width="64"
          align="center"
        >
          <template #default="{ row }">
            {{ row.isHide ? t("menuConfig.bool.yes") : t("menuConfig.bool.no") }}
          </template>
        </el-table-column>
        <el-table-column
          prop="keepAlive"
          :label="t('menuConfig.column.keepAlive')"
          width="64"
          align="center"
        >
          <template #default="{ row }">
            {{
              row.keepAlive ? t("menuConfig.bool.yes") : t("menuConfig.bool.no")
            }}
          </template>
        </el-table-column>
        <el-table-column
          prop="permissionCode"
          :label="t('menuConfig.column.permissionCode')"
          min-width="160"
          show-overflow-tooltip
        >
          <template #default="{ row }">
            <span class="menu-cell__muted">{{
              row.permissionCode || "—"
            }}</span>
          </template>
        </el-table-column>
        <el-table-column
          prop="updatedAt"
          :label="t('menuConfig.column.updatedAt')"
          width="130"
        >
          <template #default="{ row }">
            <span class="menu-cell__muted">{{ formatTime(row.updatedAt) }}</span>
          </template>
        </el-table-column>
        <el-table-column
          :label="t('menuConfig.column.actions')"
          width="120"
          fixed="right"
        >
          <template #default="{ row }">
            <perm-button
              :perm="MENU_PERM.update"
              link
              type="primary"
              @click="openEdit(row)"
            >
              {{ t("menuConfig.btn.edit") }}
            </perm-button>
            <perm-button
              :perm="MENU_PERM.delete"
              link
              type="danger"
              @click="handleDelete(row)"
            >
              {{ t("menuConfig.btn.delete") }}
            </perm-button>
          </template>
        </el-table-column>
      </fac-table>

      <!-- 分页 -->
      <div class="menu-pager">
        <el-pagination
          v-model:current-page="pageNum"
          v-model:page-size="pageSize"
          :page-sizes="[10, 20, 50, 100]"
          :total="total"
          background
          layout="total, sizes, prev, pager, next, jumper"
          :small="false"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
    </div>

    <!-- 新增 / 编辑 -->
    <menu-form-dialog
      v-model="dialogVisible"
      :mode="dialogMode"
      :row="editingRow"
      :menus="allMenus"
      @saved="emit('changed')"
      @conflict="emit('changed')"
    />

    <!-- 导入结果 -->
    <el-dialog
      v-model="importVisible"
      :title="t('menuConfig.import.title')"
      width="660px"
      append-to-body
    >
      <el-descriptions v-if="importResult" :column="3" border size="small">
        <el-descriptions-item
          :label="t('menuConfig.import.success')"
          label-class-name="import-desc__label"
        >
          <b class="import-desc--ok">{{ importResult.successCount }}</b>
        </el-descriptions-item>
        <el-descriptions-item :label="t('menuConfig.import.failure')">
          <b class="import-desc--fail">{{ importResult.failureCount }}</b>
        </el-descriptions-item>
        <el-descriptions-item :label="t('menuConfig.import.skipped')">
          <b>{{ importResult.skippedCount }}</b>
        </el-descriptions-item>
      </el-descriptions>

      <template v-if="importResult && importResult.failures.length">
        <el-alert
          v-if="importResult.failuresTruncated"
          class="import-alert"
          type="warning"
          :closable="false"
          :title="
            t('menuConfig.import.truncated', {
              n: importResult.failures.length,
            })
          "
        />
        <fac-table :data="importResult.failures" size="small" max-height="260">
          <el-table-column
            prop="rowNum"
            :label="t('menuConfig.import.rowNum')"
            width="80"
          />
          <el-table-column
            prop="bizKey"
            :label="t('menuConfig.import.bizKey')"
            width="140"
            show-overflow-tooltip
          />
          <el-table-column
            prop="message"
            :label="t('menuConfig.import.message')"
            min-width="260"
            show-overflow-tooltip
          />
        </fac-table>
      </template>
      <el-empty
        v-else-if="importResult"
        :description="
          importResult.total === 0
            ? t('menuConfig.import.empty')
            : t('menuConfig.import.noFailure')
        "
        :image-size="70"
      />

      <template #footer>
        <el-button @click="importVisible = false">{{
          t("menuConfig.btn.close")
        }}</el-button>
      </template>
    </el-dialog>
  </fac-card>
</template>

<script setup lang="ts">
import { computed, reactive, ref, watch } from "vue";
import { ElMessage, ElMessageBox } from "element-plus";
import {
  Delete,
  Document,
  Download,
  Plus,
  RefreshLeft,
  Search,
  Upload,
} from "@element-plus/icons-vue";
import FacCard from "@/components/fac-card.vue";
import FacTable from "@/components/module/fac-table.vue";
import { useTranslate } from "@/hooks/useTranslate";
import { usePermission } from "@/hooks/usePermission";
import {
  batchDeleteMenus,
  deleteMenu,
  downloadMenuTemplate,
  exportMenus,
  getMenu,
  importMenus,
  pageMenus,
  type CptFrontendMenuQuery,
  type CptFrontendMenuVO,
  type ImportResult,
} from "@/api/cptFrontendMenu";
import { MENU_PERM } from "../utils";
import MenuFormDialog from "./menu-form-dialog.vue";
import PermButton from "./perm-button.vue";

const props = defineProps<{
  // 全量菜单：树筛选模式下的本地过滤 + 弹窗父级下拉
  allMenus: CptFrontendMenuVO[];
  // 树选中的子树编码（含自身与后代）；null 表示未启用树筛选
  subtreeCodes?: string[] | null;
}>();

const emit = defineEmits<{ (e: "changed"): void }>();

const { t } = useTranslate();
const { has } = usePermission();

const query = reactive({
  menuName: "",
  menuCode: "",
  menuType: "",
  routeName: "",
});

const pageNum = ref(1);
const pageSize = ref(10);
const total = ref(0);
const rows = ref<CptFrontendMenuVO[]>([]);
const loading = ref(false);
const selected = ref<CptFrontendMenuVO[]>([]);

const isTreeMode = computed(
  () => Array.isArray(props.subtreeCodes) && props.subtreeCodes.length > 0,
);

const buildQuery = (): CptFrontendMenuQuery => {
  const result: CptFrontendMenuQuery = {
    pageNum: pageNum.value,
    pageSize: pageSize.value,
    // 排序白名单用 snake_case；默认按同级顺序，服务端会自动追加 id 兜底
    orderBy: ["sort_order asc"],
  };
  if (query.menuName.trim()) result.menuName = query.menuName.trim();
  if (query.menuCode.trim()) result.menuCode = query.menuCode.trim();
  if (query.menuType) result.menuType = query.menuType;
  if (query.routeName.trim()) result.routeName = query.routeName.trim();
  return result;
};

// 后端筛选是等值匹配，本地树筛选模式保持同一口径，避免两种模式结果不一致
const matchQuery = (row: CptFrontendMenuVO): boolean => {
  const equal = (value: string, target: string | null) =>
    !value || (target || "") === value;
  return (
    equal(query.menuName.trim(), row.menuName) &&
    equal(query.menuCode.trim(), row.menuCode) &&
    equal(query.menuType, row.menuType) &&
    equal(query.routeName.trim(), row.routeName)
  );
};

const load = async () => {
  loading.value = true;
  try {
    if (isTreeMode.value) {
      // 树筛选：数据已在内存（pageAll），本地过滤 + 本地分页
      const codes = props.subtreeCodes || [];
      const filtered = props.allMenus.filter(
        (row) => codes.indexOf(row.menuCode) !== -1 && matchQuery(row),
      );
      total.value = filtered.length;
      const start = (pageNum.value - 1) * pageSize.value;
      rows.value = filtered.slice(start, start + pageSize.value);
    } else {
      const res = await pageMenus(buildQuery());
      rows.value = res.list;
      total.value = res.total;
    }
  } catch (e) {
    rows.value = [];
    total.value = 0;
  } finally {
    loading.value = false;
  }
};

const handleSearch = () => {
  pageNum.value = 1;
  load();
};

const handleReset = () => {
  query.menuName = "";
  query.menuCode = "";
  query.menuType = "";
  query.routeName = "";
  pageNum.value = 1;
  load();
};

const handleSizeChange = () => {
  pageNum.value = 1;
  load();
};

const handleCurrentChange = () => {
  load();
};

const handleSelectionChange = (selection: CptFrontendMenuVO[]) => {
  selected.value = selection;
};

// 树筛选变化 / 全量数据刷新时，重算本地结果
watch(
  () => props.subtreeCodes,
  () => {
    pageNum.value = 1;
    load();
  },
);

watch(
  () => props.allMenus,
  () => {
    if (isTreeMode.value) load();
  },
);

/* ----------------------------- 新增 / 编辑 ----------------------------- */

const dialogVisible = ref(false);
const dialogMode = ref<"create" | "edit">("create");
const editingRow = ref<CptFrontendMenuVO | null>(null);

const openCreate = () => {
  dialogMode.value = "create";
  editingRow.value = null;
  dialogVisible.value = true;
};

const openEdit = async (row: CptFrontendMenuVO) => {
  // 重新取一次详情，确保拿到的 version 是最新的（乐观锁）
  try {
    const latest = has(MENU_PERM.get) ? await getMenu(row.id) : row;
    editingRow.value = latest || row;
    dialogMode.value = "edit";
    dialogVisible.value = true;
  } catch (e) {
    emit("changed");
  }
};

/* ------------------------------- 删除 ------------------------------- */

const handleDelete = async (row: CptFrontendMenuVO) => {
  try {
    await ElMessageBox.confirm(
      t("menuConfig.msg.deleteConfirm", { name: row.menuName }),
      t("menuConfig.msg.deleteTitle"),
      { type: "warning", confirmButtonText: t("menuConfig.btn.delete") },
    );
  } catch (e) {
    return;
  }
  try {
    await deleteMenu(row.id);
    ElMessage.success(t("menuConfig.msg.deleteOk"));
    // 删掉当前页最后一条时回退一页，避免停在空页
    if (rows.value.length === 1 && pageNum.value > 1) pageNum.value -= 1;
    emit("changed");
  } catch (e) {
    /* 拦截器已提示 */
  }
};

const handleBatchDelete = async () => {
  if (!selected.value.length) {
    ElMessage.warning(t("menuConfig.msg.noSelection"));
    return;
  }
  if (selected.value.length > 100) {
    ElMessage.warning(t("menuConfig.msg.batchLimit"));
    return;
  }
  try {
    await ElMessageBox.confirm(
      t("menuConfig.msg.batchDeleteConfirm", { n: selected.value.length }),
      t("menuConfig.msg.batchDeleteTitle"),
      { type: "warning", confirmButtonText: t("menuConfig.btn.batchDelete") },
    );
  } catch (e) {
    return;
  }

  try {
    const result = await batchDeleteMenus(selected.value.map((row) => row.id));
    if (result.failureCount > 0 && result.successCount > 0) {
      ElMessage.warning(
        t("menuConfig.msg.batchDeletePartial", {
          success: result.successCount,
          failure: result.failureCount,
        }),
      );
    } else if (result.failureCount > 0) {
      ElMessage.error(
        t("menuConfig.msg.batchDeleteResult", {
          success: result.successCount,
          failure: result.failureCount,
        }),
      );
    } else {
      ElMessage.success(t("menuConfig.msg.deleteOk"));
    }
    selected.value = [];
    pageNum.value = 1;
    emit("changed");
  } catch (e) {
    /* 拦截器已提示 */
  }
};

/* --------------------------- 导入 / 导出 --------------------------- */

const fileInputRef = ref<HTMLInputElement>();
const importing = ref(false);
const exporting = ref(false);
const importVisible = ref(false);
const importResult = ref<ImportResult | null>(null);

const triggerImport = () => {
  fileInputRef.value?.click();
};

const handleFilePicked = async (event: Event) => {
  const input = event.target as HTMLInputElement;
  const file = input.files && input.files[0];
  // 清空 value，允许连续选择同一个文件
  input.value = "";
  if (!file) return;

  if (!/\.xlsx$/i.test(file.name)) {
    ElMessage.warning(t("menuConfig.msg.importFileType"));
    return;
  }
  if (file.size > 10 * 1024 * 1024) {
    ElMessage.warning(t("menuConfig.msg.importFileSize"));
    return;
  }

  importing.value = true;
  try {
    const result = await importMenus(file);
    importResult.value = result;
    importVisible.value = true;
    if (result.successCount > 0) emit("changed");
  } catch (e) {
    /* 拦截器已提示 */
  } finally {
    importing.value = false;
  }
};

const handleExport = async () => {
  exporting.value = true;
  try {
    await exportMenus(buildQuery());
    ElMessage.success(t("menuConfig.msg.exportOk"));
  } catch (e) {
    /* 拦截器已提示 */
  } finally {
    exporting.value = false;
  }
};

const handleDownloadTemplate = async () => {
  try {
    await downloadMenuTemplate();
    ElMessage.success(t("menuConfig.msg.templateOk"));
  } catch (e) {
    /* 拦截器已提示 */
  }
};

const formatTime = (value: string): string => {
  if (!value) return "—";
  return value.replace("T", " ").slice(0, 16);
};

defineExpose({ reload: load });

load();
</script>

<style scoped>
.menu-table {
  display: flex;
  flex-direction: column;
  height: 100%;
  min-height: 560px;
}

.menu-table__title {
  color: var(--cpt-strong);
  font-size: 15px;
  font-weight: 600;
}

.menu-table__body {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 14px 16px 16px;
}

/* 查询区：去掉 el-form-item 默认下边距，整体更紧凑 */
.menu-search {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px 4px;
}

.menu-search :deep(.el-form-item) {
  margin-bottom: 0;
  margin-right: 8px;
}

.menu-search__input {
  width: 148px;
}

.menu-search__select {
  width: 118px;
}

.menu-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding-top: 2px;
  border-top: 1px solid
    color-mix(in srgb, var(--cpt-border) 65%, transparent);
}

.menu-toolbar__left,
.menu-toolbar__right {
  display: flex;
  align-items: center;
  gap: 8px;
}

.menu-toolbar__selected {
  font-size: 12px;
  color: var(--cpt-muted);
}

.menu-toolbar__file {
  display: none;
}

.menu-cell__name {
  color: var(--cpt-strong);
}

.menu-cell__code {
  font-family: "SFMono-Regular", Consolas, monospace;
  font-size: 12px;
}

.menu-cell__muted {
  color: var(--cpt-muted);
  font-size: 12px;
}

.menu-pager {
  display: flex;
  justify-content: flex-end;
}

.import-desc--ok {
  color: var(--el-color-success);
}

.import-desc--fail {
  color: var(--el-color-danger);
}

.import-alert {
  margin: 10px 0;
}
</style>
