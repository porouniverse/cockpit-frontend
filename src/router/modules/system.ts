import { MenuModule } from '@/types/menu';

const system: MenuModule = {
    enabled: true,
    order: 1,
    title: '系统管理',
    icon: 'HomeFilled',
    index: 'system',
    routes: [
        {
            path: '/system-user',
            name: 'system-user',
            meta: {
                title: '用户管理',
            },
            component: () => import(/* webpackChunkName: "system-user" */ '../../views/system/user.vue'),
        },
    ],
};

export default system;
