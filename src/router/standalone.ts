import { RouteRecordRaw } from 'vue-router';

// 独立页面（不带侧边栏/头部布局），不进入侧边栏菜单
const routes: RouteRecordRaw[] = [
    {
        path: '/login',
        meta: {
            title: '登录',
        },
        component: () => import(/* webpackChunkName: "login" */ '../views/pages/login.vue'),
    },
    {
        path: '/register',
        meta: {
            title: '注册',
        },
        component: () => import(/* webpackChunkName: "register" */ '../views/pages/register.vue'),
    },
    {
        path: '/reset-pwd',
        meta: {
            title: '重置密码',
        },
        component: () => import(/* webpackChunkName: "reset-pwd" */ '../views/pages/reset-pwd.vue'),
    },
    {
        path: '/404',
        meta: {
            title: '找不到页面',
        },
        component: () => import(/* webpackChunkName: "404" */ '../views/pages/404.vue'),
    },
];

export default routes;
