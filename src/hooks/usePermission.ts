/**
 * 按钮级权限判断
 *
 * 后端登录返回的是 superAdmin + permissions（客户端权限码永不含 "*"）：
 * 超管直接放行，普通账号按 permission_code 精确匹配。
 */
import { computed } from "vue";
import { useUserStore } from "@/store/user";

export function usePermission() {
  const userStore = useUserStore();

  const isSuperAdmin = computed(() => !!userStore.superAdmin);
  const permissions = computed<string[]>(() => userStore.permissions || []);

  // 不传 code 视为「无需权限」，方便组合式调用
  const has = (code?: string): boolean => {
    if (!code) return true;
    if (isSuperAdmin.value) return true;
    return permissions.value.indexOf(code) !== -1;
  };

  const hasAny = (codes: string[]): boolean => codes.some((code) => has(code));

  return { has, hasAny, isSuperAdmin, permissions };
}
