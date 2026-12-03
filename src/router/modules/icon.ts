import { MenuModule } from '@/types/menu';

const icon: MenuModule = {
    enabled: true,
    order: 5,
    type: 'menu',
    icon: 'Guide',
    routes: [
        {
            path: '/icon',
            name: 'icon',
            meta: {
                title: '图标',
                type: 'menu',
            },
            component: () => import(/* webpackChunkName: "icon" */ '../../views/pages/icon.vue'),
        },
    ],
};

export default icon;
