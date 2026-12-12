<template>
  <!--
    FM / Leader / 成本中心 三个二级弹层的共用外壳。
    本期只建窗体：内容区留空，等各段接口接好后往里填表单。
    放在编辑弹窗内部使用，必须 append-to-body，否则会被外层 el-dialog 的层叠上下文压住。
  -->
  <el-dialog
    v-model="visible"
    :title="title"
    width="560px"
    class="cpt-form-dialog"
    append-to-body
    :close-on-click-modal="false"
  >
    <el-empty :description="t('employee.common.placeholder')">
      <span class="relation-dialog__hint">
        {{ t("employee.common.placeholderHint") }}
      </span>
    </el-empty>

    <template #footer>
      <el-button @click="visible = false">
        {{ t("employee.common.close") }}
      </el-button>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { computed } from "vue";
import { useTranslate } from "@/hooks/useTranslate";

const props = defineProps<{
  modelValue: boolean;
  title: string;
}>();

const emit = defineEmits<{
  (e: "update:modelValue", value: boolean): void;
}>();

const { t } = useTranslate();

const visible = computed({
  get: () => props.modelValue,
  set: (value: boolean) => emit("update:modelValue", value),
});
</script>

<style scoped>
.relation-dialog__hint {
  font-size: 12px;
  line-height: 1.6;
  color: var(--cpt-muted);
}
</style>
