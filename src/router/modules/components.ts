import { MenuModule } from '@/types/menu';

const components: MenuModule = {
    enabled: true,
    order: 2,
    title: '组件',
    icon: 'Calendar',
    index: 'components',
    routes: [
        {
            path: '/form',
            name: 'forms',
            meta: {
                title: '表单',
            },
            component: () => import(/* webpackChunkName: "form" */ '../../views/element/form.vue'),
        },
        {
            path: '/upload',
            name: 'upload',
            meta: {
                title: '上传',
            },
            component: () => import(/* webpackChunkName: "upload" */ '../../views/element/upload.vue'),
        },
        {
            path: '/carousel',
            name: 'carousel',
            meta: {
                title: '走马灯',
            },
            component: () => import(/* webpackChunkName: "carousel" */ '../../views/element/carousel.vue'),
        },
        {
            path: '/calendar',
            name: 'calendar',
            meta: {
                title: '日历',
            },
            component: () => import(/* webpackChunkName: "calendar" */ '../../views/element/calendar.vue'),
        },
        {
            path: '/watermark',
            name: 'watermark',
            meta: {
                title: '水印',
            },
            component: () => import(/* webpackChunkName: "watermark" */ '../../views/element/watermark.vue'),
        },
        {
            path: '/tour',
            name: 'tour',
            meta: {
                title: '分步引导',
            },
            component: () => import(/* webpackChunkName: "tour" */ '../../views/element/tour.vue'),
        },
        {
            path: '/steps',
            name: 'steps',
            meta: {
                title: '步骤条',
            },
            component: () => import(/* webpackChunkName: "steps" */ '../../views/element/steps.vue'),
        },
        {
            path: '/statistic',
            name: 'statistic',
            meta: {
                title: '统计',
            },
            component: () => import(/* webpackChunkName: "statistic" */ '../../views/element/statistic.vue'),
        },
        {
            path: '/editor',
            name: 'editor',
            meta: {
                title: '富文本编辑器',
            },
            component: () => import(/* webpackChunkName: "editor" */ '../../views/pages/editor.vue'),
        },
        {
            path: '/markdown',
            name: 'markdown',
            meta: {
                title: 'markdown编辑器',
            },
            component: () => import(/* webpackChunkName: "markdown" */ '../../views/pages/markdown.vue'),
        },
    ],
};

export default components;
