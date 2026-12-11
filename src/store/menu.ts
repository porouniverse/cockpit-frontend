import { defineStore } from "pinia";
import { MenuItem } from "@/types/menu";
import { faccockpitMenuPage } from "@/api/menu";

/** 接口菜单派生出的动态路由定义（PAGE 节点） */
export interface MenuRouteDef {
  /** 完整路由路径（父子已拼接） */
  path: string;
  /** 唯一路由名，用于 addRoute / 标签页 i18n */
  name: string;
  /** 菜单名，写入 route.meta.title */
  title: string;
  /** 组件路径，按 views 目录映射，缺失时渲染占位页 */
  componentPath: string | null;
}

interface MenuRow {
  menuCode: string;
  menuParentCode: string | null;
  menuName: string;
  menuType: string;
  routePath: string;
  routeName: string;
  componentPath: string | null;
  icon: string | null;
  permissionCode: string | null;
  isHide: number;
  sortOrder: number;
}

// 后端 Remix 图标 → Element Plus 图标（侧边栏用 <component :is> 渲染全局 EP 图标）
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

const joinPath = (parent: string, path: string) =>
  `${parent}/${path}`.replace(/\/{2,}/g, "/");

/**
 * 父级 DIR 的 routePath 是绝对路径（/dashboard），子级 PAGE 多为相对路径（console），
 * 这里统一拼成完整路径；父级缺失视为根。
 */
const buildPathResolver = (rows: MenuRow[]) => {
  const byCode = new Map(rows.map((row) => [row.menuCode, row]));
  const cache = new Map<string, string>();
  const resolve = (row: MenuRow, depth = 0): string => {
    const cached = cache.get(row.menuCode);
    if (cached) return cached;
    const parent = row.menuParentCode
      ? byCode.get(row.menuParentCode)
      : undefined;
    let path = row.routePath || "";
    if (parent && parent.menuCode !== row.menuCode && depth < 10) {
      path = joinPath(resolve(parent, depth + 1), path);
    }
    if (!path.startsWith("/")) path = `/${path}`;
    cache.set(row.menuCode, path);
    return path;
  };
  return resolve;
};

const buildMenuTree = (
  rows: MenuRow[],
  pathOf: (row: MenuRow) => string,
): MenuItem[] => {
  const nodes = new Map<string, MenuItem>();
  rows.forEach((row) => {
    nodes.set(row.menuCode, {
      id: row.routeName || row.menuCode,
      title: row.menuName,
      index: pathOf(row),
      icon: toIcon(row.icon),
      type: row.menuType === "DIR" ? "directory" : "menu",
    });
  });

  const roots: MenuItem[] = [];
  rows.forEach((row) => {
    const node = nodes.get(row.menuCode) as MenuItem;
    const parent = row.menuParentCode
      ? nodes.get(row.menuParentCode)
      : undefined;
    if (parent && parent !== node) {
      (parent.children ??= []).push(node);
    } else {
      roots.push(node);
    }
  });
  return roots;
};

/** 按树的展示顺序收集 PAGE 节点 → 动态路由定义（第一个即登录后默认落地页） */
const buildRouteDefs = (tree: MenuItem[], rows: MenuRow[]): MenuRouteDef[] => {
  const pathOf = buildPathResolver(rows);
  const rowByPath = new Map<string, MenuRow>();
  rows.forEach((row) => rowByPath.set(pathOf(row), row));

  const defs: MenuRouteDef[] = [];
  const usedNames = new Set<string>();
  const walk = (items: MenuItem[]) => {
    items.forEach((item) => {
      if (item.children?.length) {
        walk(item.children);
        return;
      }
      const row = rowByPath.get(item.index);
      if (!row || row.menuType === "DIR") return;
      const name = row.routeName || `menu_${row.menuCode}`;
      if (usedNames.has(name)) return;
      usedNames.add(name);
      defs.push({
        path: item.index,
        name,
        title: item.title,
        componentPath: row.componentPath,
      });
    });
  };
  walk(tree);
  return defs;
};

export const useMenuStore = defineStore("menu", {
  state: () => ({
    list: [] as MenuItem[], // 接口菜单树（侧边栏渲染用）
    routes: [] as MenuRouteDef[], // PAGE 菜单派生出的动态路由
    loaded: false,
  }),
  getters: {
    // 所有菜单页路由；用于区分「菜单路由」和独立页
    menuPaths(state): string[] {
      return state.routes.map((item) => item.path);
    },
    // 当前账号可访问的路由白名单；接口暂未按用户过滤，先与全量一致
    allowedPaths(state): string[] {
      return state.routes.map((item) => item.path);
    },
    // 第一个菜单页，登录后默认跳这里；根路径不能当落地页，否则会原地循环重定向
    firstPath(state): string {
      return state.routes.find((item) => item.path !== "/")?.path ?? "/404";
    },
  },
  actions: {
    // 从后端菜单表拉全量数据，构建侧边栏树与动态路由
    async loadMenus() {
      const res: any = await faccockpitMenuPage({});
      const rows: MenuRow[] = (res.data?.list ?? [])
        .filter((row: MenuRow) => row.isHide !== 1)
        .sort(
          (a: MenuRow, b: MenuRow) =>
            a.sortOrder - b.sortOrder || a.menuName.localeCompare(b.menuName),
        );
      this.list = buildMenuTree(rows, buildPathResolver(rows));
      this.routes = buildRouteDefs(this.list, rows);
      this.loaded = true;
      console.log("[menu] 接口菜单树", this.list, "动态路由", this.routes);
    },
    reset() {
      this.list = [];
      this.routes = [];
      this.loaded = false;
    },
  },
});
