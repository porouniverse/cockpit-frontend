import { defineStore } from "pinia";
import { MenuItem } from "@/types/menu";
import { fetchMockMenuPermissions } from "@/api/text";
import type { MenuPermissionNode } from "@/api/text";
import { faccockpitMenuPage } from "@/api/menu";

// 接口给的是标识，本地是完整菜单，按标识过滤出可显示的菜单
const filterMenus = (menus: MenuItem[], allowed: string[]): MenuItem[] => {
  if (allowed.includes("*")) return menus;
  const result: MenuItem[] = [];
  menus.forEach((item) => {
    if (allowed.includes(item.id)) {
      result.push(item);
    } else if (item.children) {
      const children = filterMenus(item.children, allowed);
      if (children.length) {
        result.push({ ...item, children });
      }
    } else if (allowed.includes(item.index)) {
      result.push(item);
    }
  });
  return result;
};

// 只收集叶子节点的 name，分组的 name 不参与判断，避免整组被误放行
const collectLeafNames = (nodes: MenuPermissionNode[]): string[] =>
  nodes.flatMap((node) =>
    Array.isArray(node.children)
      ? collectLeafNames(node.children)
      : [node.name],
  );

// 收集菜单对应的路由路径（叶子菜单的 index 即路径）
const collectPaths = (menus: MenuItem[]): string[] =>
  menus.flatMap((item) =>
    item.children?.length ? collectPaths(item.children) : [item.index],
  );

export const useMenuStore = defineStore("menu", {
  state: () => ({
    list: [] as MenuItem[], //接口可见的权限
    source: [] as MenuItem[], // 本地全量菜单
  }),
  getters: {
    // 本地全部菜单路由，用来区分「菜单路由」和 standalone 页面
    menuPaths(state): string[] {
      return collectPaths(state.source);
    },
    // 当前账号可访问的路由白名单
    allowedPaths(state): string[] {
      return collectPaths(state.list);
    },
    // 过滤后第一个可访问的菜单路径，登录后默认跳这里
    firstPath(state): string {
      const find = (items: MenuItem[]): string | undefined => {
        for (const item of items) {
          if (item.children?.length) {
            const path = find(item.children);
            if (path) return path;
          } else {
            return item.index;
          }
        }
        return undefined;
      };
      return find(state.list) ?? "/dashboard";
    },
  },
  actions: {
    // 初始化菜单：保存本地全量菜单
    initMenus(localMenus: MenuItem[]) {
      this.source = localMenus;
      this.list = localMenus;
    },
    // 按接口返回的菜单标识过滤本地菜单
    setVisibleByIds(ids: string[]) {
      this.list = filterMenus(this.source, ids);
    },
    // 获取当前账号可查看的菜单，返回哪些就渲染哪些
    async loadMenus(username?: string) {
      const res = await fetchMockMenuPermissions(username);
      const res1 = await faccockpitMenuPage({});
      console.log("res1  ----->  ", res1);
      const menuslist = (res1.data?.list ?? [])
        .filter((item: any) => item.menuType === "PAGE")
        .map((item: any) => ({ name: item.routeName }));
      this.setVisibleByIds(menuslist);
      console.log("menuslist  ----->  ", menuslist);
      if (menuslist.length > 0) {
        this.setVisibleByIds(collectLeafNames(res.data));
      }

      if (menuslist.length > 0) {
        this.setVisibleByIds(collectLeafNames(res.data));
      }
    },
    // 后期接入真实接口：直接用接口返回的菜单结构覆盖
    setMenus(menus: MenuItem[]) {
      this.source = menus;
      this.list = menus;
    },
  },
});
