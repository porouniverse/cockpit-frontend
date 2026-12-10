import { MenuModule } from '@/types/menu';

const theme: MenuModule = {
    enabled: true,
    order: 10,
    type: 'menu',
    icon: 'Brush',
    routes: [
        {
            path: '/theme',
            name: 'theme',
            meta: {
                title: '主题设置',
                type: 'menu',
            },
            component: () => import(/* webpackChunkName: "theme" */ '../../views/pages/theme.vue'),
        },
    ],
};

export default theme;
