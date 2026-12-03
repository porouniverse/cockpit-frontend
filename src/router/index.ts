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
const menuModules: MenuModule[] = Object.values(moduleFiles)
  .map((mod) => mod.default)
  // 只有 enabled: true 且配置了路由的模块才注册，避免未完成的文件导致白屏
  .filter(
    (mod): mod is MenuModule =>
      mod?.enabled === true &&
      Array.isArray(mod.routes) &&
      mod.routes.length > 0,
  )
  .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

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
    children: menuModules.flatMap((mod) => mod.routes),
  },
  ...standalone,
  { path: "/:path(.*)", redirect: "/404" },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
});

router.beforeEach((to, from, next) => {
  NProgress.start();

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
