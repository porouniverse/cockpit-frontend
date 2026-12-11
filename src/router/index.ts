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
import standalone from "./standalone";
import { useMenuStore, type MenuRouteDef } from "../store/menu";

// 动态菜单页的组件映射：接口 componentPath → views 下的真实组件
const viewLoaders = import.meta.glob("../views/**/*.vue");

// 组件缺失时统一渲染占位页，避免菜单点击 404
const Placeholder = () => import("../views/pages/placeholder.vue");

// componentPath 约定：/views/xxx/yyy → src/views/xxx/yyy.vue
const resolveView = (componentPath: string | null) => {
  if (!componentPath) return Placeholder;
  const clean = componentPath.replace(/^\/+/, "").replace(/\.vue$/i, "");
  return viewLoaders[`../${clean}.vue`] ?? Placeholder;
};

const routes: RouteRecordRaw[] = [
  {
    path: "/",
    name: "Home",
    component: Home,
    // 头部入口的工具页，不属于接口菜单
    children: [
      {
        path: "/theme",
        name: "theme",
        meta: { title: "主题设置" },
        component: () => import("../views/pages/theme.vue"),
      },
      {
        path: "/ucenter",
        name: "ucenter",
        meta: { title: "个人中心" },
        component: () => import("../views/pages/ucenter.vue"),
      },
    ],
  },
  { path: "/dist/index.html", redirect: "/login" }, // ← 测试本地dist
  ...standalone,
  {
    path: "/:path(.*)",
    name: "NotFound",
    component: () => import("../views/pages/404.vue"),
  },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
});

// 未登录也可访问的独立页面（登录/注册/重置密码/404）
const publicPaths = standalone.map((route) => route.path);

// 菜单页路由在登录后按接口数据注册，只注册一次
let menuRoutesAdded = false;
const registerMenuRoutes = (defs: MenuRouteDef[]) => {
  if (menuRoutesAdded) return;
  menuRoutesAdded = true;
  defs.forEach((def) => {
    if (router.hasRoute(def.name)) return;
    router.addRoute("Home", {
      path: def.path,
      name: def.name,
      component: resolveView(def.componentPath),
      meta: { title: def.title },
    });
  });
};

// 有 token 时保证「菜单数据 + 动态路由」就绪；并发调用共用同一个进行中的 Promise
let menusPromise: Promise<void> | null = null;
export const ensureMenusReady = () => {
  const menuStore = useMenuStore();
  if (menuStore.loaded) return Promise.resolve();
  if (menusPromise) return menusPromise;
  menusPromise = (async () => {
    await menuStore.loadMenus();
    registerMenuRoutes(menuStore.routes);
  })()
    .finally(() => {
      menusPromise = null;
    })
    .catch((error) => {
      console.error("[menu] 菜单加载失败", error);
    });
  return menusPromise;
};

router.beforeEach(async (to, from, next) => {
  NProgress.start();
  const hasToken = !!localStorage.getItem("token");

  // 没 token 一律弹回登录页，避免停留在无数据的受保护页面
  if (!hasToken && !publicPaths.includes(to.path)) {
    NProgress.done();
    return next("/login");
  }

  const menuStore = useMenuStore();

  if (hasToken) {
    await ensureMenusReady();
    // 动态路由在首次导航之后才注册：目标若已落进 404，按新路由重新解析
    if (to.name === "NotFound" && menuStore.menuPaths.includes(to.path)) {
      return next({ path: to.path, replace: true });
    }
  }

  // 根路径落到第一个菜单页
  if (to.path === "/") return next(menuStore.firstPath);

  // 只约束菜单路由；登录/注册/404 等 standalone 页面不参与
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
