<template>
  <el-tooltip
    :disabled="allowed"
    :content="tipText"
    placement="top"
    :show-after="200"
  >
    <!-- 禁用的 el-button 不触发鼠标事件，用 span 承接触发区 -->
    <span class="perm-button">
      <el-button
        v-bind="$attrs"
        :disabled="finalDisabled"
        @click="emit('click', $event)"
      >
        <slot />
      </el-button>
    </span>
  </el-tooltip>
</template>

<script setup lang="ts">
import { computed } from "vue";
import { usePermission } from "@/hooks/usePermission";
import { useTranslate } from "@/hooks/useTranslate";

// 透传 type / icon / size / link 等 el-button 属性，不在外层再声明一遍
defineOptions({ inheritAttrs: false });

const props = defineProps<{
  // 所需权限码，如 cockpit.cptFrontendMenu.create；不传表示无需权限
  perm?: string;
  // 业务侧自身的禁用条件（如未勾选数据），与权限禁用取并集
  disabled?: boolean;
  // 自定义禁用提示，默认展示「当前账号没有该操作权限（code）」
  tip?: string;
}>();

const emit = defineEmits<{ (e: "click", ev: MouseEvent): void }>();

const { has } = usePermission();
const { t } = useTranslate();

const allowed = computed(() => has(props.perm));
const finalDisabled = computed(() => !!props.disabled || !allowed.value);
const tipText = computed(() => {
  if (props.disabled) return props.tip || "";
  if (!allowed.value && props.perm) {
    return t("menuConfig.msg.noPermission", { code: props.perm });
  }
  return "";
});
</script>

<style scoped>
.perm-button {
  display: inline-flex;
  align-items: center;
}
</style>
