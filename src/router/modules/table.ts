import { MenuModule } from '@/types/menu';

const table: MenuModule = {
    enabled: true,
    order: 3,
    type: 'directory',
    title: '表格',
    icon: 'Calendar',
    index: 'table',
    routes: [
        {
            path: '/table',
            name: 'basetable',
            meta: {
                title: '基础表格',
                type: 'menu',
            },
            component: () => import(/* webpackChunkName: "table" */ '../../views/table/basetable.vue'),
        },
        {
            path: '/table-editor',
            name: 'table-editor',
            meta: {
                title: '可编辑表格',
                type: 'menu',
            },
            component: () => import(/* webpackChunkName: "table-editor" */ '../../views/table/table-editor.vue'),
        },
        {
            path: '/import',
            name: 'import',
            meta: {
                title: '导入Excel',
                type: 'menu',
            },
            component: () => import(/* webpackChunkName: "import" */ '../../views/table/import.vue'),
        },
        {
            path: '/export',
            name: 'export',
            meta: {
                title: '导出Excel',
                type: 'menu',
            },
            component: () => import(/* webpackChunkName: "export" */ '../../views/table/export.vue'),
        },
    ],
};

export default table;
