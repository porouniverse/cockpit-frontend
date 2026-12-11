import {
  createRouter,
  createWebHistory,
  RouteRecordRaw,
  START_LOCATION,
} from "vue-router";
import NProgress from "nprogress";
import "nprogress/nprogress.css";
import { ElMessage } from "element-plus";
import Home from "../views/home.vue";
import { MenuModule } from "../types/menu";
import { buildMenus } from "./build-menu";
import standalone from "./standalone";
import { useMenuStore } from "../store/menu";

// 自动收集 modules 目录下的所有菜单模块
const moduleFiles = import.meta.glob<{ default: MenuModule }>(
  "./modules/*.ts",
  { eager: true },
);
// 目录可以嵌套，任意一层配置了路由就算有效
const hasRoutes = (mod: MenuModule): boolean =>
  (mod.routes?.length ?? 0) > 0 || (mod.children ?? []).some(hasRoutes);

const menuModules: MenuModule[] = Object.values(moduleFiles)
  .map((mod) => mod.default)
  // 只有 enabled: true 且（任一层）配置了路由的模块才注册，避免未完成的文件导致白屏
  .filter((mod): mod is MenuModule => mod?.enabled === true && hasRoutes(mod))
  .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

// 递归摊平嵌套目录下的所有页面路由
const collectRoutes = (mods: MenuModule[]): RouteRecordRaw[] =>
  mods.flatMap((mod) => [
    ...(mod.routes ?? []),
    ...collectRoutes(mod.children ?? []),
  ]);

// 由模块自动生成侧边栏菜单，供 main.ts 初始化菜单 store
export const localMenus = buildMenus(menuModules);

const routes: RouteRecordRaw[] = [
  {
    path: "/",
    redirect: "/dashboard",
  },
  {
    path: "/",
    name: "Home",
    component: Home,
    children: collectRoutes(menuModules),
  },
  { path: "/dist/index.html", redirect: "/login" }, // ← 测试本地dist
  ...standalone,
  { path: "/:path(.*)", redirect: "/404" },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
});

// 未登录也可访问的独立页面（登录/注册/重置密码/404）
const publicPaths = standalone.map((route) => route.path);

router.beforeEach((to, from, next) => {
  NProgress.start();

  // 没 token 一律弹回登录页，避免停留在无数据的受保护页面
  if (!localStorage.getItem("token") && !publicPaths.includes(to.path)) {
    NProgress.done();
    return next("/login");
  }

  // 只约束菜单路由；登录/注册/404 等 standalone 页面不参与
  const menuStore = useMenuStore();
  const isMenuRoute = menuStore.menuPaths.includes(to.path);
  if (!isMenuRoute || menuStore.allowedPaths.includes(to.path)) {
    return next();
  }

  // 不在接口白名单：提示并停留在当前页面
  ElMessage.warning("无权限访问该页面");
  if (from === START_LOCATION) {
    // 刷新或直接输地址进入时没有「当前页」，退到第一个有权限的菜单
    const fallback = menuStore.allowedPaths.includes(menuStore.firstPath)
      ? menuStore.firstPath
      : "/404";
    return next(fallback);
  }
  NProgress.done();
  next(false);
});

router.afterEach(() => {
  NProgress.done();
});

export default router;
