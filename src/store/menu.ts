import { defineStore } from "pinia";
import type {
  ApiMenuNode,
  AuthMenusPayload,
  MenuItem,
  MenuRouteDef,
} from "@/types/menu";
import { fetchMyMenus } from "@/api/menu";

/**
 * 导航状态：侧边栏树 + 动态路由清单 + 落地页。
 *
 * 全部结论由后端 `GET /v1/auth/menus` 给出（已按权限过滤、剪空目录、拼好完整路径），
 * 这里只做两件事：① DIR/PAGE 映射成 `el-menu` 用的节点；② 缓存在内存里给路由守卫复用。
 * 前端不再“查全表 → 自己建树 → 自己拼路径”，那套逻辑（约 130 行）已随接口迁移删除。
 */

// 后端图标串 → Element Plus 图标（侧边栏用 <component :is> 渲染全局 EP 图标）
const ICON_MAP: Record<string, string> = {
  "ri:pie-chart-line": "Odometer",
  "ri:checkbox-circle-line": "CircleCheck",
  "ri:close-circle-line": "CircleClose",
  "ri:shield-keyhole-line": "Lock",
};

const toIcon = (icon: string | null): string | undefined => {
  if (!icon) return undefined;
  return ICON_MAP[icon] ?? (icon.startsWith("ri:") ? "Menu" : icon);
};

/** 后端节点 → 侧边栏节点；PAGE 的 children 恒为空，不生成 children 字段 */
const toMenuItem = (node: ApiMenuNode): MenuItem => {
  const children =
    node.type === "DIR" && node.children?.length
      ? node.children.map(toMenuItem)
      : undefined;
  return {
    // `sidebar-item` 用 id 去取 `sidebar.${id}` 的文案：沿用路由名做 key，
    // 语言包里没有对应条目时会回退成后端下发的 title
    id: node.routeName || node.menuCode,
    title: node.title,
    index: node.fullPath,
    icon: toIcon(node.icon),
    type: node.type === "DIR" ? "directory" : "menu",
    children,
  };
};

export const useMenuStore = defineStore("menu", {
  state: () => ({
    /** 侧边栏树（已剪枝，无空目录） */
    list: [] as MenuItem[],
    /** 需注册到 vue-router 的 PAGE 路由（已拼接完整路径） */
    routes: [] as MenuRouteDef[],
    /** 登录后的默认落地页；无可见页面时为 null */
    homePath: null as string | null,
    /** 权限签名，用于排查「菜单没变」到底是没权限还是没刷新 */
    signature: "",
    loaded: false,
  }),
  getters: {
    /** 所有菜单页路由；守卫用它区分「菜单路由」和「独立页」 */
    menuPaths(state): string[] {
      return state.routes.map((item) => item.path);
    },
    /** 落地页：根路径不能当落地页，否则会原地循环重定向 */
    firstPath(state): string {
      return state.homePath || "/404";
    },
  },
  actions: {
    async loadMenus() {
      const payload: AuthMenusPayload = await fetchMyMenus();
      this.list = (payload.menus ?? []).map(toMenuItem);
      this.routes = payload.routes ?? [];
      this.homePath = payload.homePath ?? null;
      this.signature = payload.signature ?? "";
      this.loaded = true;
      console.log(
        "[menu] signature=",
        this.signature,
        "homePath=",
        this.homePath,
        "菜单树",
        this.list,
        "动态路由",
        this.routes,
      );
    },
    /** 按 route name 找完整路径（供「个人中心」这类固定入口跳转，避免硬编码 URL） */
    pathOfRouteName(name: string): string | null {
      return this.routes.find((item) => item.name === name)?.path ?? null;
    },
    reset() {
      this.list = [];
      this.routes = [];
      this.homePath = null;
      this.signature = "";
      this.loaded = false;
    },
  },
});
