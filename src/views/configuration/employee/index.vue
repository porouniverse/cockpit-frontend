<template>
  <fac-layout class="employee-page" :refresh="load">
    <fac-card class="employee">
      <template #header>
        <span class="employee__title">{{ t("employee.page.title") }}</span>
      </template>
      <template #extra>
        <span class="employee__total">
          {{ t("employee.table.total", { n: total }) }}
        </span>
      </template>

      <div class="employee__body">
        <!-- 查询区：后端为等值匹配，空值不筛选；FM / Leader / 成本中心走关联表 EXISTS -->
        <el-form
          class="employee-search"
          :model="query"
          inline
          @submit.prevent="handleSearch"
        >
          <el-form-item :label="t('employee.search.loginName')">
            <el-input
              v-model="query.loginName"
              :placeholder="t('employee.search.loginNamePlaceholder')"
              clearable
              class="employee-search__input"
              @keyup.enter="handleSearch"
            />
          </el-form-item>
          <el-form-item :label="t('employee.search.employeeChiName')">
            <el-input
              v-model="query.employeeChiName"
              :placeholder="t('employee.search.employeeChiNamePlaceholder')"
              clearable
              class="employee-search__input"
              @keyup.enter="handleSearch"
            />
          </el-form-item>
          <el-form-item :label="t('employee.search.jobTitle')">
            <el-input
              v-model="query.jobTitle"
              :placeholder="t('employee.search.jobTitlePlaceholder')"
              clearable
              class="employee-search__input"
              @keyup.enter="handleSearch"
            />
          </el-form-item>
          <el-form-item :label="t('employee.search.fmLoginName')">
            <el-input
              v-model="query.fmLoginName"
              :placeholder="t('employee.search.fmLoginNamePlaceholder')"
              clearable
              class="employee-search__input"
              @keyup.enter="handleSearch"
            />
          </el-form-item>
          <el-form-item :label="t('employee.search.leaderLoginName')">
            <el-input
              v-model="query.leaderLoginName"
              :placeholder="t('employee.search.leaderLoginNamePlaceholder')"
              clearable
              class="employee-search__input"
              @keyup.enter="handleSearch"
            />
          </el-form-item>
          <el-form-item :label="t('employee.search.costCenterId')">
            <el-input
              v-model="query.costCenterId"
              :placeholder="t('employee.search.costCenterIdPlaceholder')"
              clearable
              class="employee-search__input employee-search__input--sm"
              @keyup.enter="handleSearch"
            />
          </el-form-item>
          <el-form-item>
            <el-button type="primary" :icon="Search" @click="handleSearch">
              {{ t("employee.search.submit") }}
            </el-button>
            <el-button :icon="RefreshLeft" @click="handleReset">
              {{ t("employee.search.reset") }}
            </el-button>
          </el-form-item>
        </el-form>

        <!-- 工具栏：新增 / 删除 是预留位，本期不对接写接口 -->
        <div class="employee-toolbar">
          <div class="employee-toolbar__left">
            <el-tooltip
              :content="t('employee.btn.reserved')"
              placement="top"
              :show-after="200"
            >
              <el-button type="primary" :icon="Plus" @click="handleReserved">
                {{ t("employee.btn.create") }}
              </el-button>
            </el-tooltip>
            <el-tooltip
              :content="t('employee.btn.reserved')"
              placement="top"
              :show-after="200"
            >
              <el-button :icon="Delete" @click="handleReserved">
                {{ t("employee.btn.delete") }}
              </el-button>
            </el-tooltip>
          </div>
        </div>

        <fac-table
          v-loading="loading"
          class="employee__table"
          :data="rows"
          row-key="id"
          :empty-text="t('employee.table.empty')"
        >
          <el-table-column
            prop="loginName"
            :label="t('employee.column.loginName')"
            width="120"
          >
            <template #default="{ row }">
              <span class="employee-cell__key">{{ row.loginName }}</span>
            </template>
          </el-table-column>

          <el-table-column
            prop="employeeChiName"
            :label="t('employee.column.employeeChiName')"
            width="120"
            show-overflow-tooltip
          />

          <el-table-column
            prop="engName"
            :label="t('employee.column.engName')"
            width="140"
            show-overflow-tooltip
          />

          <el-table-column
            prop="jobTitle"
            :label="t('employee.column.jobTitle')"
            min-width="170"
            show-overflow-tooltip
          />

          <el-table-column
            prop="plantCode"
            :label="t('employee.column.plantCode')"
            width="80"
          />

          <el-table-column
            prop="workdayId"
            :label="t('employee.column.workdayId')"
            width="110"
            show-overflow-tooltip
          />

          <!-- FM / Leader / 成本中心：值在关联段里，展示服务端算好的姓名与原工号 -->
          <el-table-column
            :label="t('employee.column.fm')"
            min-width="160"
            show-overflow-tooltip
          >
            <template #default="{ row }">
              <span :class="{ 'employee-cell__muted': !row.fm }">
                {{ relationText(row.fm) }}
              </span>
            </template>
          </el-table-column>

          <el-table-column
            :label="t('employee.column.leader')"
            min-width="160"
            show-overflow-tooltip
          >
            <template #default="{ row }">
              <span :class="{ 'employee-cell__muted': !row.leader }">
                {{ relationText(row.leader) }}
              </span>
            </template>
          </el-table-column>

          <el-table-column
            :label="t('employee.column.costCenter')"
            min-width="260"
          >
            <template #default="{ row }">
              <template v-if="costCenterItemsOf(row).length">
                <el-tag
                  v-for="item in costCenterItemsOf(row)"
                  :key="item.costCenterId"
                  class="employee-cell__tag"
                  :type="item.name ? 'primary' : 'info'"
                  size="small"
                  effect="plain"
                >
                  {{ costCenterLabel(item, t("employee.common.notConfigured")) }}
                </el-tag>
              </template>
              <span v-else class="employee-cell__muted">—</span>
            </template>
          </el-table-column>

          <el-table-column
            :label="t('employee.column.actions')"
            width="110"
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
                {{ t("employee.btn.edit") }}
              </perm-button>
            </template>
          </el-table-column>
        </fac-table>

        <div class="employee__pager">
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

    <employee-form-dialog
      v-model="dialogVisible"
      :row="editingRow"
      @saved="load"
    />
  </fac-layout>
</template>

<script setup lang="ts">
import { onMounted, reactive, ref } from "vue";
import { ElMessage } from "element-plus";
import {
  Delete,
  Edit,
  Plus,
  RefreshLeft,
  Search,
} from "@element-plus/icons-vue";
import FacLayout from "@/components/fac-layout.vue";
import FacCard from "@/components/fac-card.vue";
import FacTable from "@/components/module/fac-table.vue";
import PermButton from "@/views/configuration/menuConfig/components/perm-button.vue";
import { useTranslate } from "@/hooks/useTranslate";
import {
  pageEmployees,
  type CptEmployeeDetailVO,
  type CptEmployeeQuery,
} from "@/api/cptEmployee";
import {
  CPT_EMPLOYEE_PERM as PERM,
  costCenterItemsOf,
  costCenterLabel,
  relationText,
} from "./utils";
import EmployeeFormDialog from "./components/employee-form-dialog.vue";

/**
 * 员工信息（cpt_employee 综合查询）
 * - 搜索 + 表格 + 分页；每行是「主表 + FM + Leader + 成本中心」的综合视图
 * - 新增 / 删除按钮是预留位：点了只提示，不调任何写接口
 * - 编辑走弹窗：主表字段可改，FM / Leader / 成本中心只读展示 + 「修改」进入二级弹层（本期仅建窗体）
 */
const { t } = useTranslate();

const query = reactive({
  loginName: "",
  employeeChiName: "",
  jobTitle: "",
  fmLoginName: "",
  leaderLoginName: "",
  costCenterId: "",
});

const pageNum = ref(1);
const pageSize = ref(10);
const total = ref(0);
const rows = ref<CptEmployeeDetailVO[]>([]);
const loading = ref(false);

const dialogVisible = ref(false);
const editingRow = ref<CptEmployeeDetailVO | null>(null);

/** 只把有值的筛选项发出去：后端等值匹配，空串虽然也不筛选，但少传更清楚 */
const buildQuery = (): CptEmployeeQuery => {
  const result: CptEmployeeQuery = {
    pageNum: pageNum.value,
    pageSize: pageSize.value,
  };
  if (query.loginName.trim()) result.loginName = query.loginName.trim();
  if (query.employeeChiName.trim()) {
    result.employeeChiName = query.employeeChiName.trim();
  }
  if (query.jobTitle.trim()) result.jobTitle = query.jobTitle.trim();
  if (query.fmLoginName.trim()) result.fmLoginName = query.fmLoginName.trim();
  if (query.leaderLoginName.trim()) {
    result.leaderLoginName = query.leaderLoginName.trim();
  }
  if (query.costCenterId.trim()) result.costCenterId = query.costCenterId.trim();
  return result;
};

const load = async () => {
  loading.value = true;
  try {
    const res = await pageEmployees(buildQuery());
    rows.value = res.list;
    total.value = res.total;
  } catch {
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
  query.loginName = "";
  query.employeeChiName = "";
  query.jobTitle = "";
  query.fmLoginName = "";
  query.leaderLoginName = "";
  query.costCenterId = "";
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

/** 预留按钮：明确告诉用户"这里还没接"，不做静默空操作 */
const handleReserved = () => {
  ElMessage.info(t("employee.btn.reserved"));
};

const openEdit = (row: CptEmployeeDetailVO) => {
  editingRow.value = row;
  dialogVisible.value = true;
};

onMounted(() => {
  load();
});
</script>

<style scoped>
/* 页面容器改成列向 flex：fac-layout 的根元素原样接收该 class，
   上级 .content 高度确定，height: 100% 才能解析出具体高度 */
.employee-page {
  display: flex;
  flex-direction: column;
  height: 100%;
}

.employee {
  /* flex: 1 0 auto：空闲高度全给卡片，内容过多时不收缩，交给 .content 滚动 */
  flex: 1 0 auto;
  min-height: 0;
}

.employee__title {
  font-size: 14px;
  font-weight: 500;
}

.employee__total {
  font-size: 12px;
  color: var(--cpt-muted);
}

/* fac-card__body 是 flex:1 的块级元素，这里把它变成列向容器，
   内容区才能作为 flex 项吃掉卡片撑满后剩余的高度 */
.employee :deep(.fac-card__body) {
  display: flex;
  flex-direction: column;
}

.employee__body {
  display: flex;
  flex-direction: column;
  gap: 12px;
  box-sizing: border-box;
  padding: 14px 16px 16px;
  flex: 1 0 auto;
}

/* 表格区：撑满剩余高度，数据少时保留兜底高度，让分页条落在表格下方 */
.employee__table {
  flex: 1;
  min-height: 330px;
}

/* 查询区：与系统配置页一致，靠右对齐、去掉 el-form-item 默认下边距 */
.employee-search {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: flex-end;
  gap: 6px 4px;
}

.employee-search :deep(.el-form-item) {
  margin-bottom: 0;
  margin-right: 8px;
}

.employee-search :deep(.el-form-item:last-child) {
  margin-right: 0;
}

.employee-search__input {
  width: 180px;
}

.employee-search__input--sm {
  width: 130px;
}

.employee-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.employee-toolbar__left {
  display: flex;
  align-items: center;
  gap: 8px;
}

/* 登录名与其它字段区分：只改颜色不改字体，与系统配置页口径一致 */
.employee-cell__key {
  color: var(--el-color-primary);
}

.employee-cell__muted {
  color: var(--cpt-muted);
}

.employee-cell__tag + .employee-cell__tag {
  margin-left: 4px;
}

.employee__pager {
  display: flex;
  justify-content: flex-end;
}
</style>
