/**
 * 导航相关类型。
 *
 * 数据来源只有一处：`GET /api/v1/auth/menus`（后端已按权限过滤、剪空目录、拼好完整路径）。
 * 前端不再维护"模块 → 菜单"的静态描述，`router/modules/*` 那套已删除。
 */

/** 侧边栏节点类型：directory = 不可点击的分组，menu = 可跳转的页面 */
export type MenuNodeType = "directory" | "menu";

/** 侧边栏渲染用的节点（由后端 menus 映射而来） */
export interface MenuItem {
  /** 菜单编码，列表 key */
  id: string;
  title: string;
  /** 完整路径；`el-sub-menu` 也用它做唯一 index（DIR 没有路由，但有路径段） */
  index: string;
  icon?: string;
  type: MenuNodeType;
  children?: MenuItem[];
}

/** 动态路由定义：只对应 PAGE，后端已拼好绝对路径 */
export interface MenuRouteDef {
  path: string;
  /** vue-router name，全局唯一 */
  name: string;
  /** 写入 route.meta.title */
  title: string;
  /** 组件路径，如 /views/system/user（views/ 段不可省） */
  component: string;
  /** 1=页面缓存；前端暂未接 keep-alive 时可忽略 */
  keepAlive?: number;
  /** 可见所需权限码；null=登录即可见 */
  permissionCode?: string | null;
}

/** 后端原始节点：type 为 DIR / PAGE */
export interface ApiMenuNode {
  menuCode: string;
  /** 路由名（全局唯一）；DIR 也下发，前端用它做 i18n key */
  routeName: string;
  title: string;
  fullPath: string;
  icon: string | null;
  type: "DIR" | "PAGE";
  children: ApiMenuNode[];
}

/** `GET /v1/auth/menus` 的 data */
export interface AuthMenusPayload {
  /** 导航签名：superAdmin + 排序后的权限码 + 菜单表版本因子；未变等价于"权限与菜单都没动过" */
  signature: string;
  /** 登录后默认落地页；一个可见页面都没有时为 null */
  homePath: string | null;
  menus: ApiMenuNode[];
  routes: MenuRouteDef[];
}
