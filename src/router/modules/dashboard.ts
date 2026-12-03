import { MenuModule } from '@/types/menu';

const dashboard: MenuModule = {
    enabled: true,
    order: 0,
    type: 'menu',
    icon: 'Odometer',
    routes: [
        {
            path: '/dashboard',
            name: 'dashboard',
            meta: {
                title: '系统首页',
                type: 'menu',
            },
            component: () => import(/* webpackChunkName: "dashboard" */ '../../views/dashboard.vue'),
        },
    ],
};

export default dashboard;
