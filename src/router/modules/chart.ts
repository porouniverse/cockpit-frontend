import { MenuModule } from '@/types/menu';

const chart: MenuModule = {
    order: 4,
    title: '图表',
    icon: 'PieChart',
    index: 'chart',
    routes: [
        {
            path: '/schart',
            name: 'schart',
            meta: {
                title: 'schart图表',
            },
            component: () => import(/* webpackChunkName: "schart" */ '../../views/chart/schart.vue'),
        },
        {
            path: '/echarts',
            name: 'echarts',
            meta: {
                title: 'echarts图表',
            },
            component: () => import(/* webpackChunkName: "echarts" */ '../../views/chart/echarts.vue'),
        },
    ],
};

export default chart;
