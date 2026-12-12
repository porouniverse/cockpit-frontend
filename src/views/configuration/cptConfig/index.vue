<template>
  <fac-layout class="cpt-config-page" :refresh="reload">
    <fac-card class="cpt-config">
      <template #header>
        <span class="cpt-config__title">{{ t("cptConfig.page.title") }}</span>
      </template>
      <template #extra>
        <span class="cpt-config__total">
          {{ t("cptConfig.table.total", { n: total }) }}
        </span>
      </template>

      <div class="cpt-config__body">
        <!-- 查询区：后端为等值匹配，空值不筛选 -->
        <el-form
          class="config-search"
          :model="query"
          inline
          @submit.prevent="handleSearch"
        >
          <el-form-item :label="t('cptConfig.search.configKey')">
            <el-input
              v-model="query.configKey"
              :placeholder="t('cptConfig.search.configKeyPlaceholder')"
              clearable
              class="config-search__input"
              @keyup.enter="handleSearch"
            />
          </el-form-item>
          <el-form-item :label="t('cptConfig.search.groupCode')">
            <el-input
              v-model="query.groupCode"
              :placeholder="t('cptConfig.search.groupCodePlaceholder')"
              clearable
              class="config-search__input"
              @keyup.enter="handleSearch"
            />
          </el-form-item>
          <el-form-item :label="t('cptConfig.search.valueType')">
            <el-select
              v-model="query.valueType"
              :placeholder="t('cptConfig.search.valueTypePlaceholder')"
              clearable
              class="config-search__select"
            >
              <el-option
                v-for="item in VALUE_TYPES"
                :key="item"
                :label="item"
                :value="item"
              />
            </el-select>
          </el-form-item>
          <el-form-item :label="t('cptConfig.search.isSensitive')">
            <el-select
              v-model="query.isSensitive"
              :placeholder="t('cptConfig.search.isSensitivePlaceholder')"
              clearable
              class="config-search__select"
            >
              <el-option :label="t('cptConfig.common.yes')" :value="1" />
              <el-option :label="t('cptConfig.common.no')" :value="0" />
            </el-select>
          </el-form-item>
          <el-form-item>
            <el-button type="primary" :icon="Search" @click="handleSearch">
              {{ t("cptConfig.search.submit") }}
            </el-button>
            <el-button :icon="RefreshLeft" @click="handleReset">
              {{ t("cptConfig.search.reset") }}
            </el-button>
          </el-form-item>
        </el-form>

        <!-- 工具栏 -->
        <div class="config-toolbar">
          <div class="config-toolbar__left">
            <perm-button
              :perm="PERM.create"
              type="primary"
              :icon="Plus"
              @click="openCreate"
            >
              {{ t("cptConfig.btn.create") }}
            </perm-button>
          </div>
          <div class="config-toolbar__right">
            <perm-button
              :perm="PERM.update"
              :loading="refreshingAll"
              :icon="Refresh"
              @click="handleRefreshAll"
            >
              {{ t("cptConfig.btn.refreshAll") }}
            </perm-button>
            <perm-button
              :perm="PERM.export"
              :loading="exporting"
              :icon="Download"
              @click="handleExport"
            >
              {{ t("cptConfig.btn.export") }}
            </perm-button>
          </div>
        </div>

        <!-- 表格：自身带最低高度，数据量少时整页也不会塌成一条 -->
        <fac-table
          v-loading="loading"
          class="cpt-config__table"
          :data="rows"
          row-key="id"
          :empty-text="t('cptConfig.table.empty')"
        >
          <el-table-column
            prop="configKey"
            :label="t('cptConfig.column.configKey')"
            min-width="200"
            show-overflow-tooltip
          >
            <template #default="{ row }">
              <span class="config-cell__key">{{ row.configKey }}</span>
            </template>
          </el-table-column>

          <el-table-column
            prop="configValue"
            :label="t('cptConfig.column.configValue')"
            min-width="240"
            show-overflow-tooltip
          >
            <template #default="{ row }">
              <span class="config-cell__value">{{ singleLine(row.configValue) }}</span>
            </template>
          </el-table-column>

          <el-table-column
            prop="valueType"
            :label="t('cptConfig.column.valueType')"
            width="100"
          />

          <el-table-column
            prop="groupCode"
            :label="t('cptConfig.column.groupCode')"
            width="130"
            show-overflow-tooltip
          />

          <el-table-column
            :label="t('cptConfig.column.isSensitive')"
            width="90"
            align="center"
          >
            <template #default="{ row }">
              <el-tag
                :type="row.isSensitive === 1 ? 'warning' : 'info'"
                size="small"
                effect="plain"
              >
                {{
                  row.isSensitive === 1
                    ? t("cptConfig.common.yes")
                    : t("cptConfig.common.no")
                }}
              </el-tag>
            </template>
          </el-table-column>

          <el-table-column
            prop="sortOrder"
            :label="t('cptConfig.column.sortOrder')"
            width="90"
            align="center"
          />

          <!-- 缓存 key：一键复制 -->
          <el-table-column
            :label="t('cptConfig.column.redisKey')"
            min-width="260"
            show-overflow-tooltip
          >
            <template #default="{ row }">
              <div class="config-cell__key-row">
                <span class="config-cell__redis">{{ row.redisKey }}</span>
                <el-tooltip
                  :content="t('cptConfig.btn.copyKey')"
                  placement="top"
                  :show-after="200"
                >
                  <el-button
                    class="config-cell__copy"
                    :icon="CopyDocument"
                    link
                    size="small"
                    @click="handleCopy(row.redisKey)"
                  />
                </el-tooltip>
              </div>
            </template>
          </el-table-column>

          <!-- 对账三态：文案 + 颜色双通道，不只靠颜色区分 -->
          <el-table-column
            :label="t('cptConfig.column.cacheState')"
            width="120"
            align="center"
          >
            <template #default="{ row }">
              <el-tag
                v-if="row.cacheState"
                :type="cacheTagType(row.cacheState)"
                size="small"
              >
                {{ t(`cptConfig.cacheState.${row.cacheState}`) }}
              </el-tag>
              <span v-else class="config-cell__muted">
                {{ t("cptConfig.cacheState.unknown") }}
              </span>
            </template>
          </el-table-column>

          <el-table-column
            :label="t('cptConfig.column.actions')"
            width="210"
            fixed="right"
          >
            <template #default="{ row }">
              <perm-button
                :perm="PERM.update"
                link
                type="primary"
                :icon="Edit"
                @click="openEdit(row)"
              >
                {{ t("cptConfig.btn.edit") }}
              </perm-button>
              <perm-button
                v-if="row.cacheState !== 'consistent'"
                :perm="PERM.update"
                link
                type="warning"
                :icon="Refresh"
                @click="handleRefreshRow(row)"
              >
                {{ t("cptConfig.btn.refreshRow") }}
              </perm-button>
              <perm-button
                :perm="PERM.delete"
                link
                type="danger"
                :icon="Delete"
                @click="handleDelete(row)"
              >
                {{ t("cptConfig.btn.delete") }}
              </perm-button>
            </template>
          </el-table-column>
        </fac-table>

        <div class="cpt-config__pager">
          <el-pagination
            v-model:current-page="pageNum"
            v-model:page-size="pageSize"
            :page-sizes="[10, 20, 50, 100]"
            :total="total"
            background
            layout="total, sizes, prev, pager, next, jumper"
            @size-change="handleSizeChange"
            @current-change="handleCurrentChange"
          />
        </div>
      </div>
    </fac-card>

    <config-form-dialog
      v-model="dialogVisible"
      :mode="dialogMode"
      :row="editingRow"
      @saved="reload"
    />
  </fac-layout>
</template>

<script setup lang="ts">
import { onMounted, reactive, ref } from "vue";
import { ElMessage, ElMessageBox } from "element-plus";
import {
  CopyDocument,
  Delete,
  Download,
  Edit,
  Plus,
  Refresh,
  RefreshLeft,
  Search,
} from "@element-plus/icons-vue";
import FacLayout from "@/components/fac-layout.vue";
import FacCard from "@/components/fac-card.vue";
import FacTable from "@/components/module/fac-table.vue";
import PermButton from "@/views/configuration/menuConfig/components/perm-button.vue";
import { useTranslate } from "@/hooks/useTranslate";
import {
  deleteConfig,
  exportConfigs,
  pageConfigs,
  refreshCache,
  type CptConfigQuery,
  type CptConfigVO,
} from "@/api/cptConfig";
import { copyText } from "@/utils/clipboard";
import {
  CPT_CONFIG_PERM as PERM,
  VALUE_TYPES,
  cacheStateOf,
  singleLine,
  type CacheState,
} from "./utils";
import ConfigFormDialog from "./components/config-form-dialog.vue";

/**
 * 系统参数配置页（cpt_config）
 * - 搜索 + 表格 + 分页 + 新增/编辑/删除/导出
 * - 表格额外展示 Redis key（可一键复制）与「库 vs 缓存」对账三态
 * - 刷新缓存：整表「以库为准刷新全部」，行级只在不一致/无缓存时出现
 */
const { t } = useTranslate();

/** 列表行：在 VO 上挂一列"对账状态"，避免模板里反复算 null 判断 */
type ConfigRow = CptConfigVO & { cacheState: CacheState | null };

const query = reactive({
  configKey: "",
  groupCode: "",
  valueType: "",
  isSensitive: null as number | null,
});

const pageNum = ref(1);
const pageSize = ref(10);
const total = ref(0);
const rows = ref<ConfigRow[]>([]);
const loading = ref(false);
const exporting = ref(false);
const refreshingAll = ref(false);

const dialogVisible = ref(false);
const dialogMode = ref<"create" | "edit">("create");
const editingRow = ref<CptConfigVO | null>(null);

const cacheTagType = (state: CacheState | null) => {
  if (state === "consistent") return "success";
  if (state === "diff") return "danger";
  return "info";
};

/** 查询条件：page 用带分页的，export 用不带分页的（导出忽略分页，但少传更清楚） */
const buildQuery = (withPaging = true): CptConfigQuery => {
  const result: CptConfigQuery = { orderBy: ["sort_order asc"] };
  if (query.configKey.trim()) result.configKey = query.configKey.trim();
  if (query.groupCode.trim()) result.groupCode = query.groupCode.trim();
  if (query.valueType) result.valueType = query.valueType;
  if (query.isSensitive !== null && query.isSensitive !== undefined) {
    result.isSensitive = query.isSensitive;
  }
  if (withPaging) {
    result.pageNum = pageNum.value;
    result.pageSize = pageSize.value;
  }
  return result;
};

const load = async () => {
  loading.value = true;
  try {
    const res = await pageConfigs(buildQuery());
    rows.value = res.list.map((item) => ({
      ...item,
      cacheState: cacheStateOf(item),
    }));
    total.value = res.total;
  } catch {
    rows.value = [];
    total.value = 0;
  } finally {
    loading.value = false;
  }
};

const reload = () => load();

const handleSearch = () => {
  pageNum.value = 1;
  load();
};

const handleReset = () => {
  query.configKey = "";
  query.groupCode = "";
  query.valueType = "";
  query.isSensitive = null;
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

const openCreate = () => {
  dialogMode.value = "create";
  editingRow.value = null;
  dialogVisible.value = true;
};

const openEdit = (row: CptConfigVO) => {
  dialogMode.value = "edit";
  editingRow.value = row;
  dialogVisible.value = true;
};

const handleDelete = async (row: CptConfigVO) => {
  try {
    await ElMessageBox.confirm(
      t("cptConfig.msg.deleteConfirm", { key: row.configKey }),
      t("cptConfig.msg.deleteTitle"),
      { type: "warning" },
    );
  } catch {
    return;
  }
  try {
    await deleteConfig(row.id);
    ElMessage.success(t("cptConfig.msg.deleteSuccess"));
    // 删到当前页空了就回退一页，避免停在空白页
    if (rows.value.length === 1 && pageNum.value > 1) pageNum.value -= 1;
    await load();
  } catch {
    // 错误提示由拦截器给出
  }
};

const handleCopy = async (key: string) => {
  const ok = await copyText(key);
  if (ok) {
    ElMessage.success(t("cptConfig.msg.copySuccess"));
  } else {
    ElMessage.warning(t("cptConfig.msg.copyFailed"));
  }
};

const handleRefreshRow = async (row: CptConfigVO) => {
  try {
    const res = await refreshCache([row.id]);
    ElMessage.success(
      t("cptConfig.msg.refreshRowDone", { n: res.refreshed }),
    );
    await load();
  } catch {
    // 错误提示由拦截器给出
  }
};

const handleRefreshAll = async () => {
  try {
    await ElMessageBox.confirm(
      t("cptConfig.msg.refreshAllConfirm"),
      t("cptConfig.msg.refreshAllTitle"),
      { type: "warning" },
    );
  } catch {
    return;
  }
  refreshingAll.value = true;
  try {
    const res = await refreshCache();
    ElMessage.success(
      t("cptConfig.msg.refreshAllDone", {
        n: res.refreshed,
        evicted: res.evicted,
      }),
    );
    await load();
  } catch {
    // 错误提示由拦截器给出
  } finally {
    refreshingAll.value = false;
  }
};

const handleExport = async () => {
  exporting.value = true;
  try {
    await exportConfigs(buildQuery(false));
  } finally {
    exporting.value = false;
  }
};

onMounted(() => {
  load();
});
</script>

<style scoped>
/* 页面容器改成列向 flex：fac-layout 的根元素原样接收该 class，
   上级 .content 高度确定，height: 100% 才能解析出具体高度 */
.cpt-config-page {
  display: flex;
  flex-direction: column;
  height: 100%;
}

.cpt-config {
  /* flex: 1 0 auto：空闲高度全给卡片，内容过多时不收缩，交给 .content 滚动 */
  flex: 1 0 auto;
  min-height: 0;
}

.cpt-config__title {
  font-size: 14px;
  font-weight: 500;
}

.cpt-config__total {
  font-size: 12px;
  color: var(--cpt-muted);
}

/* fac-card__body 是 flex:1 的块级元素，这里把它变成列向容器，
   内容区才能作为 flex 项吃掉卡片撑满后剩余的高度
   （纯百分比高度在 flex 项上解析不可靠，实测会退化成内容高度） */
.cpt-config :deep(.fac-card__body) {
  display: flex;
  flex-direction: column;
}

.cpt-config__body {
  display: flex;
  flex-direction: column;
  gap: 12px;
  /* fac-card__body 自身没有内边距，内容需要自己留出与边框的间隙 */
  box-sizing: border-box;
  padding: 14px 16px 16px;
  /* 只在有富余高度时增长，数据多时按内容撑开（不收缩、不裁切表格） */
  flex: 1 0 auto;
}

/* 表格区：撑满剩余高度，并在数据量少时保留兜底高度，
   让分页条落在表格下方而不是紧贴最后一行 */
.cpt-config__table {
  flex: 1;
  min-height: 330px;
}

/* 查询区：去掉 el-form-item 默认下边距，避免与工具栏间距过大 */
.config-search {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  /* 查询区整体靠右，与下方工具栏/分页条的右边缘对齐 */
  justify-content: flex-end;
  gap: 6px 4px;
}

.config-search :deep(.el-form-item) {
  margin-bottom: 0;
  margin-right: 8px;
}

/* 靠右后末项不能残留右外边距，否则与容器右边缘差 8px */
.config-search :deep(.el-form-item:last-child) {
  margin-right: 0;
}

.config-search__input {
  width: 200px;
}

.config-search__select {
  width: 140px;
}

.config-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.config-toolbar__left,
.config-toolbar__right {
  display: flex;
  align-items: center;
  gap: 8px;
}

/* 参数键与 Redis Key 不改字体，仅用蓝色与普通字段值区分 */
.config-cell__key {
  color: var(--el-color-primary);
}

.config-cell__value {
  color: var(--cpt-table-text);
}

.config-cell__key-row {
  display: flex;
  align-items: center;
  gap: 4px;
  min-width: 0;
}

.config-cell__redis {
  color: var(--el-color-primary);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.config-cell__copy {
  flex: none;
}

.config-cell__muted {
  color: var(--cpt-muted);
}

.cpt-config__pager {
  display: flex;
  justify-content: flex-end;
}
</style>
