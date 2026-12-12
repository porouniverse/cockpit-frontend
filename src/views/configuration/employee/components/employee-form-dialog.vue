<template>
  <el-dialog
    v-model="visible"
    :title="t('employee.dialog.editTitle')"
    width="80%"
    class="cpt-form-dialog"
    :close-on-click-modal="false"
    @closed="handleClosed"
  >
    <el-form
      ref="formRef"
      v-loading="detailLoading"
      :model="form"
      :rules="rules"
      label-width="110px"
      class="employee-form"
    >
      <div class="employee-form__section">
        {{ t("employee.section.base") }}
      </div>

      <!-- 登录名只读：业务唯一键 + 三张关联表的关联键，后端更新接口也不收这个字段 -->
      <el-form-item :label="t('employee.form.loginName')">
        <div class="employee-form__readonly">
          <span class="employee-form__value">{{ form.loginName || "—" }}</span>
          <span class="employee-form__hint">
            {{ t("employee.form.loginNameHint") }}
          </span>
        </div>
      </el-form-item>

      <div class="employee-form__grid">
        <el-form-item :label="t('employee.form.plantCode')" prop="plantCode">
          <el-input v-model="form.plantCode" maxlength="32" />
        </el-form-item>
        <el-form-item :label="t('employee.form.employeeChiName')" prop="employeeChiName">
          <el-input v-model="form.employeeChiName" maxlength="64" />
        </el-form-item>
        <el-form-item :label="t('employee.form.engName')" prop="engName">
          <el-input v-model="form.engName" maxlength="128" />
        </el-form-item>
        <el-form-item :label="t('employee.form.jobTitle')" prop="jobTitle">
          <el-input v-model="form.jobTitle" maxlength="128" />
        </el-form-item>
        <el-form-item :label="t('employee.form.workdayId')" prop="workdayId">
          <el-input v-model="form.workdayId" maxlength="64" />
        </el-form-item>
        <el-form-item :label="t('employee.form.sapId')" prop="sapId">
          <el-input v-model="form.sapId" maxlength="64" />
        </el-form-item>
        <el-form-item
          :label="t('employee.form.workEmail')"
          prop="workEmail"
          class="is-full"
        >
          <el-input v-model="form.workEmail" maxlength="128" />
        </el-form-item>
      </div>

      <!-- 组织关系：三段都是别的表，本弹窗只读展示；改动各自进二级弹层 -->
      <div class="employee-form__section">
        {{ t("employee.section.relation") }}
      </div>

      <div class="employee-form__grid">
        <el-form-item :label="t('employee.form.fm')">
          <div class="employee-form__relation">
            <span class="employee-form__value">{{ relationText(detail?.fm ?? null) }}</span>
            <perm-button :perm="PERM.update" link type="primary" :icon="Edit" @click="openRelation('fm')">
              {{ t("employee.btn.modify") }}
            </perm-button>
          </div>
        </el-form-item>

        <el-form-item :label="t('employee.form.leader')">
          <div class="employee-form__relation">
            <span class="employee-form__value">{{ relationText(detail?.leader ?? null) }}</span>
            <perm-button :perm="PERM.update" link type="primary" :icon="Edit" @click="openRelation('leader')">
              {{ t("employee.btn.modify") }}
            </perm-button>
          </div>
        </el-form-item>

        <el-form-item :label="t('employee.form.costCenter')" class="is-full">
          <div class="employee-form__relation">
            <div class="employee-form__tags">
              <template v-if="costCenterItems.length">
                <el-tag
                  v-for="item in costCenterItems"
                  :key="item.costCenterId"
                  :type="item.name ? 'primary' : 'info'"
                  size="small"
                  effect="plain"
                >
                  {{ costCenterLabel(item, t("employee.common.notConfigured")) }}
                </el-tag>
              </template>
              <span v-else class="employee-form__value">—</span>
            </div>
            <perm-button :perm="PERM.update" link type="primary" :icon="Edit" @click="openRelation('costCenter')">
              {{ t("employee.btn.modify") }}
            </perm-button>
          </div>
        </el-form-item>
      </div>

      <div class="employee-form__section">
        {{ t("employee.section.audit") }}
      </div>

      <div class="employee-form__grid employee-form__audit">
        <div class="employee-form__audit-item">
          <span class="employee-form__audit-label">{{ t("employee.form.createdAt") }}</span>
          <span class="employee-form__audit-value">{{ formatTime(detail?.createdAt) }}</span>
        </div>
        <div class="employee-form__audit-item">
          <span class="employee-form__audit-label">{{ t("employee.form.createdBy") }}</span>
          <span class="employee-form__audit-value">{{ createdByText }}</span>
        </div>
        <div class="employee-form__audit-item">
          <span class="employee-form__audit-label">{{ t("employee.form.updatedAt") }}</span>
          <span class="employee-form__audit-value">{{ formatTime(detail?.updatedAt) }}</span>
        </div>
        <div class="employee-form__audit-item">
          <span class="employee-form__audit-label">{{ t("employee.form.updatedBy") }}</span>
          <span class="employee-form__audit-value">{{ updatedByText }}</span>
        </div>
      </div>
    </el-form>

    <template #footer>
      <el-button @click="visible = false">
        {{ t("employee.common.cancel") }}
      </el-button>
      <el-button type="primary" :loading="submitting" @click="submit">
        {{ t("employee.common.save") }}
      </el-button>
    </template>

    <!-- 三个二级弹层：本期只建窗体，内容待接入 -->
    <employee-relation-dialog
      v-model="relationVisible.fm"
      :title="t('employee.dialog.fmTitle')"
    />
    <employee-relation-dialog
      v-model="relationVisible.leader"
      :title="t('employee.dialog.leaderTitle')"
    />
    <employee-relation-dialog
      v-model="relationVisible.costCenter"
      :title="t('employee.dialog.costCenterTitle')"
    />
  </el-dialog>
</template>

<script setup lang="ts">
import { computed, reactive, ref, watch } from "vue";
import { ElMessage } from "element-plus";
import type { FormInstance, FormRules } from "element-plus";
import { Edit } from "@element-plus/icons-vue";
import PermButton from "@/views/configuration/menuConfig/components/perm-button.vue";
import { useTranslate } from "@/hooks/useTranslate";
import {
  getEmployee,
  updateEmployee,
  type CptEmployeeDetailVO,
  type CptEmployeeUpdatePayload,
} from "@/api/cptEmployee";
import {
  CPT_EMPLOYEE_PERM as PERM,
  blankToNull,
  costCenterItemsOf,
  costCenterLabel,
  formatTime,
  relationText,
} from "../utils";
import EmployeeRelationDialog from "./employee-relation-dialog.vue";

/**
 * 编辑员工信息（主表字段）。
 * - 打开时按主键回源取最新详情：列表里的 version 可能已过期，且 FM / Leader / 成本中心也要最新值
 * - 只有 cpt_employee 自身字段可改；loginName 只读；FM / Leader / 成本中心只读展示 + 二级弹层
 * - 提交是全量覆盖：可编辑字段全部回传（空串归一成 null），version 用回源取到的那一份
 */
const props = defineProps<{
  modelValue: boolean;
  row: CptEmployeeDetailVO | null;
}>();

const emit = defineEmits<{
  (e: "update:modelValue", value: boolean): void;
  (e: "saved"): void;
}>();

const { t } = useTranslate();

const visible = computed({
  get: () => props.modelValue,
  set: (value: boolean) => emit("update:modelValue", value),
});

const formRef = ref<FormInstance>();
const submitting = ref(false);
const detailLoading = ref(false);
/** 最新一份详情：组织关系段与审计信息都读它，而不是列表里的快照 */
const detail = ref<CptEmployeeDetailVO | null>(null);

/**
 * 可编辑字段。
 * 注意 loginName 不在其中：后端 DTO 没有这个分量，传了也会被忽略，前端不该把它塞进请求体。
 */
const form = reactive({
  loginName: "",
  plantCode: "",
  workdayId: "",
  sapId: "",
  employeeChiName: "",
  engName: "",
  workEmail: "",
  jobTitle: "",
});

/** 回源拿到的乐观锁版本号；null 表示还没取到，此时不允许提交 */
const version = ref<number | null>(null);

const createdByText = computed(() => {
  const item = detail.value;
  if (!item) return "—";
  return item.createdByName
    ? `${item.createdByName}（${item.createdBy}）`
    : item.createdBy || "—";
});

const updatedByText = computed(() => {
  const item = detail.value;
  if (!item) return "—";
  return item.updatedByName
    ? `${item.updatedByName}（${item.updatedBy}）`
    : item.updatedBy || "—";
});

/** 成本中心展示项：与 detail.costCenterIds 同序，名称缺失时由 costCenterLabel 落成「未命名」 */
const costCenterItems = computed(() => costCenterItemsOf(detail.value ?? {}));

const relationVisible = reactive({
  fm: false,
  leader: false,
  costCenter: false,
});

const validateEmail = (
  _rule: unknown,
  value: string,
  callback: (error?: Error) => void,
) => {
  const trimmed = (value ?? "").trim();
  if (!trimmed) {
    callback();
    return;
  }
  const ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed);
  callback(ok ? undefined : new Error(t("employee.form.workEmailInvalid")));
};

const rules = computed<FormRules>(() => ({
  plantCode: [
    {
      required: true,
      message: t("employee.form.plantCodeRequired"),
      trigger: "blur",
    },
  ],
  workEmail: [{ validator: validateEmail, trigger: "blur" }],
}));

const fillForm = (item: CptEmployeeDetailVO) => {
  detail.value = item;
  version.value = item.version;
  form.loginName = item.loginName ?? "";
  form.plantCode = item.plantCode ?? "";
  form.workdayId = item.workdayId ?? "";
  form.sapId = item.sapId ?? "";
  form.employeeChiName = item.employeeChiName ?? "";
  form.engName = item.engName ?? "";
  form.workEmail = item.workEmail ?? "";
  form.jobTitle = item.jobTitle ?? "";
};

const resetForm = () => {
  detail.value = null;
  version.value = null;
  form.loginName = "";
  form.plantCode = "";
  form.workdayId = "";
  form.sapId = "";
  form.employeeChiName = "";
  form.engName = "";
  form.workEmail = "";
  form.jobTitle = "";
  formRef.value?.clearValidate();
};

/** 按主键取最新详情并回填表单；失败说明记录已删或没权限，关掉弹窗 */
const loadLatest = async (): Promise<boolean> => {
  const id = props.row?.id;
  if (!id) return false;
  detailLoading.value = true;
  try {
    const latest = await getEmployee(id);
    fillForm(latest);
    return true;
  } catch {
    visible.value = false;
    return false;
  } finally {
    detailLoading.value = false;
  }
};

watch(
  () => props.modelValue,
  async (opened) => {
    if (!opened) return;
    resetForm();
    await loadLatest();
  },
);

const handleClosed = () => {
  resetForm();
};

const openRelation = (kind: keyof typeof relationVisible) => {
  relationVisible[kind] = true;
};

const buildPayload = (): CptEmployeeUpdatePayload | null => {
  if (!props.row || version.value === null) return null;
  return {
    id: props.row.id,
    version: version.value,
    // 厂区是必填（后端 @NotBlank），这里保持原样不 trim 成 null
    plantCode: form.plantCode.trim(),
    workdayId: blankToNull(form.workdayId),
    sapId: blankToNull(form.sapId),
    employeeChiName: blankToNull(form.employeeChiName),
    engName: blankToNull(form.engName),
    workEmail: blankToNull(form.workEmail),
    jobTitle: blankToNull(form.jobTitle),
  };
};

const submit = async () => {
  const formEl = formRef.value;
  if (!formEl) return;
  const valid = await formEl.validate().catch(() => false);
  if (!valid) return;

  const payload = buildPayload();
  if (!payload) return;

  submitting.value = true;
  try {
    await updateEmployee(payload);
    ElMessage.success(t("employee.msg.saveSuccess"));
    visible.value = false;
    emit("saved");
  } catch (error) {
    // 409：别人先改了同一条记录。直接把最新内容读回来，避免用户拿旧 version 反复失败。
    // 其它错误（400/404/网络）已由拦截器提示，保持表单内容不动。
    const status = (error as { response?: { status?: number } })?.response?.status;
    if (status === 409) {
      const refreshed = await loadLatest();
      if (refreshed) ElMessage.warning(t("employee.msg.versionConflict"));
    }
  } finally {
    submitting.value = false;
  }
};
</script>

<style scoped>
.employee-form__section {
  margin: 2px 0 12px;
  padding-left: 9px;
  border-left: 3px solid var(--el-color-primary);
  font-size: 13px;
  font-weight: 600;
  line-height: 1.2;
  color: var(--cpt-strong);
}

.employee-form__section:not(:first-child) {
  margin-top: 6px;
}

.employee-form__grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  column-gap: 16px;
}

.employee-form__grid .is-full {
  grid-column: 1 / -1;
}

.employee-form :deep(.el-form-item) {
  margin-bottom: 16px;
}

.employee-form__readonly {
  display: flex;
  align-items: baseline;
  gap: 10px;
  flex-wrap: wrap;
  min-height: 32px;
}

.employee-form__value {
  color: var(--cpt-strong);
}

.employee-form__hint {
  font-size: 12px;
  line-height: 1.5;
  color: var(--cpt-muted);
}

/* 只读段：值与「修改」按钮同一行、按钮紧跟值（不要把按钮推到最右，间距 20cm 的按钮读不出归属） */
.employee-form__relation {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 4px 10px;
  width: 100%;
  min-height: 32px;
}

.employee-form__tags {
  display: flex;
  flex-wrap: wrap;
  gap: 4px 4px;
  min-width: 0;
}

/* 审计信息是只读文本，不是表单项：用两列网格排，避免撑出多余的 el-form-item 间距 */
.employee-form__audit {
  row-gap: 8px;
  padding-bottom: 4px;
}

.employee-form__audit-item {
  display: flex;
  align-items: baseline;
  gap: 8px;
  min-width: 0;
  font-size: 12px;
}

.employee-form__audit-label {
  flex: none;
  color: var(--cpt-muted);
}

.employee-form__audit-value {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: var(--cpt-table-text);
}
</style>
