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
import { registerUnauthorizedHandler } from "../https/unauthorized";
import { useMenuStore, type MenuRouteDef } from "../store/menu";
import { useUserStore } from "../store/user";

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

// 登录态失效统一走客户端跳转：不再整页刷新（整页刷新会重跑 main.ts 的请求，
// token 未清就会陷入"请求 401 → 重载 → 再请求"的死循环）。
registerUnauthorizedHandler(() => {
  // 清内存态：菜单与用户信息一起失效，否则页面还会按旧权限继续渲染
  try {
    useMenuStore().reset();
    const userStore = useUserStore();
    if (userStore.token || userStore.info) userStore.clearLogin();
  } catch (e) {
    // pinia 尚未就绪（极早期 401）：只做跳转
  }
  if (router.currentRoute.value.path !== "/login") {
    router.replace("/login").catch(() => {});
  }
});

// 未登录也可访问的独立页面（登录/注册/重置密码/404）
const publicPaths = standalone.map((route) => route.path);

// 菜单页路由按接口数据注册；每次菜单重新加载后都可安全再调（按 path 去重）
const registerMenuRoutes = (defs: MenuRouteDef[]) => {
  // 已被占用的路径（独立页、先注册的菜单）不再重复注册：
  // 同父级同 path 的新记录会被插到旧记录前面，后来的会覆盖先到的
  const existingPaths = new Set(router.getRoutes().map((r) => r.path));
  defs.forEach((def) => {
    if (existingPaths.has(def.path)) return;
    // 名字被其它路径占用时换一个唯一名：只按名字跳过会让这个 path 无人注册，
    // 守卫里 NotFound 的重新解析就会原地打转（Infinite redirect）
    let name = def.name;
    let i = 1;
    while (router.hasRoute(name)) name = `${def.name}_${i++}`;
    router.addRoute("Home", {
      path: def.path,
      name,
      component: resolveView(def.componentPath),
      meta: { title: def.title },
    });
    existingPaths.add(def.path);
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
  const isPublic = publicPaths.includes(to.path);

  // 没 token 一律弹回登录页，避免停留在无数据的受保护页面
  if (!hasToken && !isPublic) {
    NProgress.done();
    return next("/login");
  }

  const menuStore = useMenuStore();

  // 只有受保护页面才需要「菜单 + 动态路由」。登录页/404 不做菜单请求：
  // token 失效时若在这里也请求，会和 401 处理互相点火，形成整页刷新死循环。
  if (hasToken && !isPublic) {
    await ensureMenusReady();

    // ensureMenusReady 期间可能已因 401 被清掉登录态，直接交给登录页，不再继续解析
    if (!localStorage.getItem("token")) {
      return next("/login");
    }

    // 动态路由在首次导航之后才注册：目标若已落进 404，按新路由重新解析。
    // 必须确认该 path 真的已注册，否则会反复重定向到同一地址（Infinite redirect）
    if (
      to.name === "NotFound" &&
      menuStore.menuPaths.includes(to.path) &&
      router.getRoutes().some((r) => r.path === to.path)
    ) {
      return next({ path: to.path, replace: true });
    }
  }

  // 根路径落到第一个菜单页
  if (to.path === "/") return next(menuStore.firstPath);

  // 只约束菜单路由；登录/注册/404 等 standalone 页面不参与
  const isMenuRoute = menuStore.menuPaths.includes(to.path);
  // 权限第一步：超级管理员菜单全部开放；其余账号暂沿用菜单白名单
  const userStore = useUserStore();
  const canAccess =
    userStore.superAdmin || menuStore.allowedPaths.includes(to.path);
  if (!isMenuRoute || canAccess) {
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
