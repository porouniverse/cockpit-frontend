import { createRouter, createWebHashHistory, RouteRecordRaw } from 'vue-router';
import NProgress from 'nprogress';
import 'nprogress/nprogress.css';
import Home from '../views/home.vue';
import { MenuModule } from '../types/menu';
import { buildMenus } from './build-menu';
import standalone from './standalone';

// 自动收集 modules 目录下的所有菜单模块
const moduleFiles = import.meta.glob<{ default: MenuModule }>('./modules/*.ts', { eager: true });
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
        path: '/',
        redirect: '/dashboard',
    },
    {
        path: '/',
        name: 'Home',
        component: Home,
        children: menuModules.flatMap((mod) => mod.routes),
    },
    ...standalone,
    { path: '/:path(.*)', redirect: '/404' },
];

const router = createRouter({
    history: createWebHashHistory(),
    routes,
});

router.beforeEach((to, from, next) => {
    NProgress.start();
    next();
});

router.afterEach(() => {
    NProgress.done();
});

export default router;
