<template>
  <el-dialog
    v-model="visible"
    :title="
      mode === 'create'
        ? t('cptConfig.dialog.createTitle')
        : t('cptConfig.dialog.editTitle')
    "
    width="620px"
    class="cpt-form-dialog"
    :close-on-click-modal="false"
    @closed="handleClosed"
  >
    <el-form
      ref="formRef"
      :model="form"
      :rules="rules"
      label-width="110px"
      class="config-form"
    >
      <el-form-item :label="t('cptConfig.form.configKey')" prop="configKey">
        <el-input
          v-model="form.configKey"
          :placeholder="t('cptConfig.form.configKeyPlaceholder')"
          maxlength="128"
          show-word-limit
        />
      </el-form-item>

      <el-form-item :label="t('cptConfig.form.configValue')" prop="configValue">
        <el-input
          v-model="form.configValue"
          type="textarea"
          :rows="5"
          :placeholder="t('cptConfig.form.configValuePlaceholder')"
        />
        <div class="config-form__hint">
          {{ t("cptConfig.form.configValueHint") }}
        </div>
      </el-form-item>

      <el-form-item :label="t('cptConfig.form.valueType')" prop="valueType">
        <el-select v-model="form.valueType" class="config-form__select">
          <el-option
            v-for="item in VALUE_TYPES"
            :key="item"
            :label="item"
            :value="item"
          />
        </el-select>
      </el-form-item>

      <el-form-item :label="t('cptConfig.form.groupCode')" prop="groupCode">
        <el-input
          v-model="form.groupCode"
          :placeholder="t('cptConfig.form.groupCodePlaceholder')"
          maxlength="64"
        />
      </el-form-item>

      <el-form-item :label="t('cptConfig.form.remark')" prop="remark">
        <el-input
          v-model="form.remark"
          type="textarea"
          :rows="2"
          maxlength="255"
          show-word-limit
          :placeholder="t('cptConfig.form.remarkPlaceholder')"
        />
      </el-form-item>

      <el-form-item :label="t('cptConfig.form.isSensitive')">
        <el-radio-group v-model="form.isSensitive">
          <el-radio :value="0">{{ t("cptConfig.common.no") }}</el-radio>
          <el-radio :value="1">{{ t("cptConfig.common.yes") }}</el-radio>
        </el-radio-group>
        <div class="config-form__hint">
          {{ t("cptConfig.form.isSensitiveHint") }}
        </div>
      </el-form-item>

      <el-form-item
        :label="t('cptConfig.form.sortOrder')"
        prop="sortOrder"
        class="config-form__last"
      >
        <el-input-number v-model="form.sortOrder" :min="0" :max="99999" />
      </el-form-item>
    </el-form>

    <template #footer>
      <el-button @click="visible = false">
        {{ t("cptConfig.common.cancel") }}
      </el-button>
      <el-button type="primary" :loading="submitting" @click="submit">
        {{ t("cptConfig.common.save") }}
      </el-button>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { computed, reactive, ref, watch } from "vue";
import { ElMessage } from "element-plus";
import type { FormInstance, FormRules } from "element-plus";
import {
  createConfig,
  getConfig,
  updateConfig,
  type CptConfigCreatePayload,
  type CptConfigVO,
} from "@/api/cptConfig";
import { useTranslate } from "@/hooks/useTranslate";
import { VALUE_TYPES } from "../utils";

/**
 * 新增 / 编辑系统参数配置。
 * 后端更新是全量覆盖：本弹窗的字段即全部业务字段，业务字段都提交，避免误清空。
 */
const props = defineProps<{
  modelValue: boolean;
  mode: "create" | "edit";
  row: CptConfigVO | null;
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
// 编辑时的乐观锁版本号，取最新值，不用列表里的快照（列表可能已过期）
const version = ref<number | null>(null);

const form = reactive<CptConfigCreatePayload>({
  configKey: "",
  configValue: "",
  valueType: "string",
  groupCode: "",
  remark: null,
  isSensitive: 0,
  sortOrder: 0,
});

const rules = computed<FormRules>(() => ({
  configKey: [
    {
      required: true,
      message: t("cptConfig.form.configKeyRequired"),
      trigger: "blur",
    },
  ],
  configValue: [
    {
      required: true,
      message: t("cptConfig.form.configValueRequired"),
      trigger: "blur",
    },
  ],
  valueType: [
    {
      required: true,
      message: t("cptConfig.form.valueTypeRequired"),
      trigger: "change",
    },
  ],
  groupCode: [
    {
      required: true,
      message: t("cptConfig.form.groupCodeRequired"),
      trigger: "blur",
    },
  ],
}));

const resetForm = () => {
  form.configKey = "";
  form.configValue = "";
  form.valueType = "string";
  form.groupCode = "";
  form.remark = null;
  form.isSensitive = 0;
  form.sortOrder = 0;
  version.value = null;
  formRef.value?.clearValidate();
};

// 打开时按模式初始化：编辑一律回源取最新 version
watch(
  () => props.modelValue,
  async (opened) => {
    if (!opened) return;
    resetForm();
    if (props.mode === "edit" && props.row) {
      try {
        const latest = await getConfig(props.row.id);
        form.configKey = latest.configKey;
        form.configValue = latest.configValue;
        form.valueType = latest.valueType;
        form.groupCode = latest.groupCode;
        form.remark = latest.remark ?? null;
        form.isSensitive = latest.isSensitive;
        form.sortOrder = latest.sortOrder;
        version.value = latest.version;
      } catch {
        // 取最新失败（记录被删/无 get 权限）：关掉弹窗，错误提示已由拦截器给出
        visible.value = false;
      }
    }
  },
);

const handleClosed = () => {
  resetForm();
};

const submit = async () => {
  const formEl = formRef.value;
  if (!formEl) return;
  const valid = await formEl.validate().catch(() => false);
  if (!valid) return;

  submitting.value = true;
  try {
    const payload: CptConfigCreatePayload = {
      configKey: form.configKey.trim(),
      configValue: form.configValue,
      valueType: form.valueType,
      groupCode: form.groupCode.trim(),
      remark: form.remark && form.remark.trim() ? form.remark.trim() : null,
      isSensitive: form.isSensitive,
      sortOrder: form.sortOrder,
    };

    if (props.mode === "create") {
      await createConfig(payload);
    } else if (props.row && version.value !== null) {
      await updateConfig({
        ...payload,
        id: props.row.id,
        version: version.value,
      });
    }

    ElMessage.success(t("cptConfig.msg.saveSuccess"));
    visible.value = false;
    emit("saved");
  } catch {
    // 409/400 等由拦截器提示；版本冲突时让用户重新打开弹窗取最新版本
  } finally {
    submitting.value = false;
  }
};
</script>

<style scoped>
.config-form__hint {
  font-size: 12px;
  line-height: 1.5;
  color: var(--cpt-muted);
  margin-top: 4px;
}

.config-form__select {
  width: 200px;
}

.config-form__last {
  margin-bottom: 0;
}
</style>
