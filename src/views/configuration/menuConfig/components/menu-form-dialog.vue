<template>
  <el-dialog
    v-model="visible"
    :title="
      mode === 'edit'
        ? t('menuConfig.form.editTitle')
        : t('menuConfig.form.createTitle')
    "
    width="85%"
    top="10vh"
    class="cpt-form-dialog"
    append-to-body
    destroy-on-close
    :close-on-click-modal="false"
  >
    <el-form
      ref="formRef"
      :model="form"
      :rules="rules"
      label-width="106px"
      class="menu-form"
      @submit.prevent
    >
      <div class="menu-form__section">
        {{ t("menuConfig.form.sectionBase") }}
      </div>
      <div class="menu-form__grid">
        <el-form-item
          :label="t('menuConfig.form.menuName')"
          prop="menuName"
          class="is-full"
        >
          <el-input
            v-model="form.menuName"
            :placeholder="t('menuConfig.form.menuNamePlaceholder')"
            maxlength="64"
            show-word-limit
          />
        </el-form-item>

        <el-form-item :label="t('menuConfig.form.menuCode')" prop="menuCode">
          <el-input
            v-model="form.menuCode"
            :placeholder="t('menuConfig.form.menuCodePlaceholder')"
            maxlength="32"
          >
            <template #append>
              <el-button @click="fillGeneratedCode">{{
                t("menuConfig.btn.generateCode")
              }}</el-button>
            </template>
          </el-input>
        </el-form-item>

        <el-form-item
          :label="t('menuConfig.form.parentCode')"
          prop="menuParentCode"
        >
          <el-tree-select
            v-model="form.menuParentCode"
            :data="parentTreeData"
            node-key="menuCode"
            :props="{ value: 'menuCode', label: 'menuName', children: 'children' }"
            :placeholder="t('menuConfig.form.parentCodePlaceholder')"
            check-strictly
            clearable
            filterable
            :render-after-expand="false"
            class="menu-form__control"
          />
        </el-form-item>

        <el-form-item :label="t('menuConfig.form.menuType')" prop="menuType">
          <el-radio-group v-model="form.menuType">
            <el-radio-button value="DIR">{{
              t("menuConfig.type.DIR")
            }}</el-radio-button>
            <el-radio-button value="PAGE">{{
              t("menuConfig.type.PAGE")
            }}</el-radio-button>
          </el-radio-group>
        </el-form-item>

        <el-form-item :label="t('menuConfig.form.sortOrder')" prop="sortOrder">
          <el-input-number
            v-model="form.sortOrder"
            :min="0"
            :max="9999"
            :step="10"
            controls-position="right"
            class="menu-form__control"
          />
        </el-form-item>
      </div>

      <div class="menu-form__section">
        {{ t("menuConfig.form.sectionRoute") }}
      </div>
      <div class="menu-form__grid">
        <el-form-item :label="t('menuConfig.form.routePath')" prop="routePath">
          <el-input
            v-model="form.routePath"
            :placeholder="t('menuConfig.form.routePathPlaceholder')"
            maxlength="128"
          />
        </el-form-item>

        <el-form-item :label="t('menuConfig.form.routeName')" prop="routeName">
          <el-input
            v-model="form.routeName"
            :placeholder="t('menuConfig.form.routeNamePlaceholder')"
            maxlength="64"
          />
        </el-form-item>

        <el-form-item
          :label="t('menuConfig.form.componentPath')"
          prop="componentPath"
        >
          <el-input
            v-model="form.componentPath"
            :disabled="isDir"
            :placeholder="
              isDir
                ? t('menuConfig.form.componentPathDirHint')
                : t('menuConfig.form.componentPathPlaceholder')
            "
            maxlength="128"
          />
        </el-form-item>

        <el-form-item :label="t('menuConfig.form.icon')" prop="icon">
          <el-input
            v-model="form.icon"
            :placeholder="t('menuConfig.form.iconPlaceholder')"
            maxlength="64"
          />
        </el-form-item>
      </div>

      <div class="menu-form__section">
        {{ t("menuConfig.form.sectionControl") }}
      </div>
      <div class="menu-form__grid">
        <el-form-item
          :label="t('menuConfig.form.permissionCode')"
          prop="permissionCode"
          class="is-full"
        >
          <!-- 目录是纯分组：可访问性由"剪枝后还有没有子页面"决定，不允许配权限码（后端同样会拒） -->
          <el-input
            v-model="form.permissionCode"
            :disabled="isDir"
            :placeholder="t('menuConfig.form.permissionCodePlaceholder')"
            maxlength="128"
          />
        </el-form-item>

        <el-form-item :label="t('menuConfig.form.keepAlive')" prop="keepAlive">
          <el-switch
            v-model="form.keepAlive"
            :active-value="1"
            :inactive-value="0"
            :disabled="isDir"
          />
        </el-form-item>

        <el-form-item
          :label="t('menuConfig.form.remark')"
          prop="remark"
          class="is-full"
        >
          <el-input
            v-model="form.remark"
            type="textarea"
            :rows="2"
            maxlength="255"
            show-word-limit
            :placeholder="t('menuConfig.form.remarkPlaceholder')"
          />
        </el-form-item>
      </div>
    </el-form>

    <template #footer>
      <el-button @click="visible = false">{{
        t("menuConfig.btn.cancel")
      }}</el-button>
      <el-button type="primary" :loading="submitting" @click="submit">
        {{ t("menuConfig.btn.save") }}
      </el-button>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { computed, nextTick, reactive, ref, watch } from "vue";
import { ElMessage } from "element-plus";
import type { FormInstance, FormRules } from "element-plus";
import { useTranslate } from "@/hooks/useTranslate";
import {
  createMenu,
  updateMenu,
  type CptFrontendMenuCreatePayload,
  type CptFrontendMenuVO,
} from "@/api/cptFrontendMenu";
import {
  buildMenuTree,
  collectSubtreeCodes,
  generateMenuCode,
  type MenuTreeNode,
} from "../utils";

const props = defineProps<{
  modelValue: boolean;
  mode: "create" | "edit";
  // 编辑时的行数据（含 version）
  row?: CptFrontendMenuVO | null;
  // 全量菜单：父级下拉与「同级下一个排序值」都从这里算
  menus: CptFrontendMenuVO[];
}>();

const emit = defineEmits<{
  (e: "update:modelValue", value: boolean): void;
  (e: "saved"): void;
  (e: "conflict"): void;
}>();

const { t } = useTranslate();

const formRef = ref<FormInstance>();
const submitting = ref(false);

const visible = computed({
  get: () => props.modelValue,
  set: (value: boolean) => emit("update:modelValue", value),
});

interface MenuFormState {
  menuCode: string;
  menuParentCode: string | null;
  menuName: string;
  menuType: string;
  routePath: string;
  routeName: string;
  componentPath: string | null;
  icon: string | null;
  permissionCode: string | null;
  keepAlive: number;
  sortOrder: number;
  remark: string | null;
}

const emptyForm = (): MenuFormState => ({
  menuCode: generateMenuCode(),
  menuParentCode: null,
  menuName: "",
  menuType: "PAGE",
  routePath: "",
  routeName: "",
  componentPath: null,
  icon: null,
  permissionCode: null,
  keepAlive: 0,
  sortOrder: 10,
  remark: null,
});

const form = reactive<MenuFormState>(emptyForm());

const isDir = computed(() => form.menuType === "DIR");
const editingId = computed(() =>
  props.mode === "edit" && props.row ? props.row.id : null,
);

// 父级候选：排除自身及后代，避免成环
const parentTreeData = computed<MenuTreeNode[]>(() => {
  if (props.mode !== "edit" || !props.row) return buildMenuTree(props.menus);
  const excluded = new Set(collectSubtreeCodes(props.menus, props.row.menuCode));
  return buildMenuTree(props.menus.filter((m) => !excluded.has(m.menuCode)));
});

const rules = computed<FormRules>(() => ({
  menuCode: [
    { required: true, message: t("menuConfig.form.ruleCodeRequired"), trigger: "blur" },
    {
      validator: (_rule: any, value: string, callback: (error?: Error) => void) => {
        if (!value) return callback(new Error(t("menuConfig.form.ruleCodeRequired")));
        if (!/^[A-Za-z0-9]{1,32}$/.test(value)) {
          return callback(new Error(t("menuConfig.form.ruleCodePattern")));
        }
        const duplicated = props.menus.some(
          (item) => item.menuCode === value && item.id !== editingId.value,
        );
        if (duplicated) {
          return callback(new Error(t("menuConfig.form.ruleCodeDuplicate")));
        }
        return callback();
      },
      trigger: "blur",
    },
  ],
  menuName: [
    { required: true, message: t("menuConfig.form.ruleNameRequired"), trigger: "blur" },
    { max: 64, message: t("menuConfig.form.maxLength", { n: 64 }), trigger: "blur" },
  ],
  menuType: [
    { required: true, message: t("menuConfig.form.ruleTypeRequired"), trigger: "change" },
  ],
  routePath: [
    { required: true, message: t("menuConfig.form.rulePathRequired"), trigger: "blur" },
    {
      // 与后端 CptFrontendMenuRules.ROUTE_PATH_REGEX 逐字一致：单段、绝对、无参数
      pattern: /^\/[A-Za-z0-9_-]+$/,
      message: t("menuConfig.form.rulePathPattern"),
      trigger: "blur",
    },
  ],
  componentPath: [
    {
      validator: (_rule: any, value: string, callback: (error?: Error) => void) => {
        if (isDir.value) return callback();
        const text = (value || "").trim();
        if (!text) {
          return callback(new Error(t("menuConfig.form.ruleComponentRequired")));
        }
        if (!/^\/views\/[A-Za-z0-9_-]+(\/[A-Za-z0-9_-]+)*$/.test(text)) {
          return callback(new Error(t("menuConfig.form.ruleComponentPattern")));
        }
        return callback();
      },
      trigger: "blur",
    },
  ],
  routeName: [
    { required: true, message: t("menuConfig.form.ruleRouteNameRequired"), trigger: "blur" },
    {
      validator: (_rule: any, value: string, callback: (error?: Error) => void) => {
        if (!value) return callback();
        const duplicated = props.menus.some(
          (item) => item.routeName === value && item.id !== editingId.value,
        );
        if (duplicated) {
          return callback(new Error(t("menuConfig.form.ruleRouteNameDuplicate")));
        }
        return callback();
      },
      trigger: "blur",
    },
  ],
  sortOrder: [{ required: true, message: t("menuConfig.form.ruleTypeRequired"), trigger: "change" }],
}));

// 目录不需要组件路径与页面缓存，也不允许配权限码（后端 CHECK 同样禁止）
watch(isDir, (value) => {
  if (value) {
    form.componentPath = null;
    form.keepAlive = 0;
    form.permissionCode = null;
  }
});

// 切换父级时，给「新增」自动算下一个同级排序值
watch(
  () => form.menuParentCode,
  (parentCode) => {
    if (props.mode !== "create") return;
    const siblings = props.menus.filter(
      (item) => (item.menuParentCode || null) === (parentCode || null),
    );
    const maxSort = siblings.length
      ? Math.max.apply(
          null,
          siblings.map((item) => item.sortOrder),
        )
      : 0;
    form.sortOrder = maxSort + 10;
  },
);

const fillGeneratedCode = () => {
  form.menuCode = generateMenuCode();
};

const toNullable = (value: string | null): string | null => {
  const text = (value || "").trim();
  return text ? text : null;
};

const buildPayload = (): CptFrontendMenuCreatePayload => ({
  menuCode: form.menuCode.trim(),
  menuParentCode: toNullable(form.menuParentCode),
  menuName: form.menuName.trim(),
  menuType: form.menuType,
  routePath: form.routePath.trim(),
  routeName: form.routeName.trim(),
  componentPath: isDir.value ? null : toNullable(form.componentPath),
  icon: toNullable(form.icon),
  permissionCode: isDir.value ? null : toNullable(form.permissionCode),
  keepAlive: isDir.value ? 0 : form.keepAlive,
  sortOrder: form.sortOrder,
  remark: toNullable(form.remark),
});

const submit = async () => {
  if (!formRef.value || submitting.value) return;
  try {
    await formRef.value.validate();
  } catch (e) {
    return;
  }

  submitting.value = true;
  try {
    if (props.mode === "edit" && props.row) {
      await updateMenu({
        ...buildPayload(),
        id: props.row.id,
        version: props.row.version,
      });
      ElMessage.success(t("menuConfig.msg.updateOk"));
    } else {
      await createMenu(buildPayload());
      ElMessage.success(t("menuConfig.msg.createOk"));
    }
    visible.value = false;
    emit("saved");
  } catch (error: any) {
    // 版本冲突：数据已被他人改过，关闭弹窗并让父组件刷新
    if (
      props.mode === "edit" &&
      error &&
      error.response &&
      error.response.status === 409
    ) {
      ElMessage.warning(t("menuConfig.msg.versionConflict"));
      visible.value = false;
      emit("conflict");
    }
    // 其余错误（403 / 唯一键冲突 / 网络）拦截器已提示，保留弹窗让用户改
  } finally {
    submitting.value = false;
  }
};

// 打开时按模式初始化表单
watch(
  () => props.modelValue,
  (open) => {
    if (!open) return;
    if (props.mode === "edit" && props.row) {
      const row = props.row;
      Object.assign(form, {
        menuCode: row.menuCode,
        menuParentCode: row.menuParentCode,
        menuName: row.menuName,
        menuType: row.menuType,
        routePath: row.routePath,
        routeName: row.routeName,
        componentPath: row.componentPath,
        icon: row.icon,
        permissionCode: row.permissionCode,
        keepAlive: row.keepAlive,
        sortOrder: row.sortOrder,
        remark: row.remark,
      });
    } else {
      Object.assign(form, emptyForm());
    }
    submitting.value = false;
    nextTick(() => formRef.value?.clearValidate());
  },
);
</script>

<style scoped>
.menu-form__section {
  margin: 2px 0 12px;
  padding-left: 9px;
  border-left: 3px solid var(--el-color-primary);
  font-size: 13px;
  font-weight: 600;
  line-height: 1.2;
  color: var(--cpt-strong);
}

.menu-form__section:not(:first-child) {
  margin-top: 6px;
}

.menu-form__grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  column-gap: 16px;
}

.menu-form__grid .is-full {
  grid-column: 1 / -1;
}

.menu-form__control {
  width: 100%;
}

.menu-form :deep(.el-form-item) {
  margin-bottom: 16px;
}
</style>
