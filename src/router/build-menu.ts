import { RouteRecordRaw } from "vue-router";
import { MenuItem, MenuModule, MenuType } from "@/types/menu";

const getTitle = (route: RouteRecordRaw) =>
  (route.meta?.title as string) || route.path;

// 路由页 → 菜单叶子
const buildLeaf = (route: RouteRecordRaw): MenuItem => ({
  id: String(route.name ?? route.path),
  title: getTitle(route),
  index: route.path,
  type: (route.meta?.type as MenuType) || "menu",
});

// 模块 → 菜单节点，目录可以无限嵌套
const buildMenuItem = (mod: MenuModule): MenuItem => {
  console.log("mod  ----->  ", mod);
  const children = [
    ...(mod.routes ?? []).map(buildLeaf),
    ...(mod.children ?? [])
      .slice()
      .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
      .map(buildMenuItem),
  ];
  const type: MenuType = mod.type ?? (children.length ? "directory" : "menu");

  // 菜单页：没有子节点，用第一条路由的信息
  if (type === "menu") {
    const route = mod.routes?.[0];
    return {
      id: String(route?.name ?? mod.index ?? mod.title),
      title: mod.title || (route ? getTitle(route) : ""),
      index: route?.path ?? mod.index ?? "",
      icon: mod.icon,
      type: "menu",
    };
  }

  const groupId = mod.index || mod.title || "";
  return {
    id: groupId,
    title: mod.title || groupId,
    index: groupId,
    icon: mod.icon,
    type: "directory",
    children,
  };
};

// 把菜单模块转换为侧边栏菜单结构
export function buildMenus(modules: MenuModule[]): MenuItem[] {
  return modules.flatMap((mod) => {
    const item = buildMenuItem(mod);
    // 目录下没有任何菜单页时不渲染空目录
    return item.type === "directory" && !item.children?.length ? [] : [item];
  });
}
