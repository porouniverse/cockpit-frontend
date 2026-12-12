import faccockpit from "@/https/faccockpit";
import type { ApiEnvelope } from "@/api/cptFrontendMenu";
import type { AuthMenusPayload } from "@/types/menu";

/**
 * 当前登录账号可见的菜单树 + 动态路由。
 *
 * 服务端已按 permission_code 过滤、剪掉空目录、拼好完整路径，
 * 前端不再自己查表建树（`/admin/cptFrontendMenu/pageAll` 已收回管理端权限）。
 */
export const fetchMyMenus = async (): Promise<AuthMenusPayload> => {
  const res = await faccockpit.get<ApiEnvelope<AuthMenusPayload>>(
    "/v1/auth/menus",
    {},
    {},
  );
  return res.data;
};
