import { MenuModule } from '@/types/menu';

const extra: MenuModule = {
    enabled: true,
    order: 7,
    type: 'directory',
    title: '附加页面',
    icon: 'DocumentAdd',
    index: 'extra',
    routes: [
        {
            path: '/ucenter',
            name: 'ucenter',
            meta: {
                title: '个人中心',
                type: 'menu',
            },
            component: () => import(/* webpackChunkName: "ucenter" */ '../../views/pages/ucenter.vue'),
        },
    ],
};

export default extra;
