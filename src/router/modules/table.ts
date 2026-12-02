import { MenuModule } from '@/types/menu';

const table: MenuModule = {
    enabled: true,
    order: 3,
    title: '表格',
    icon: 'Calendar',
    index: 'table',
    routes: [
        {
            path: '/table',
            name: 'basetable',
            meta: {
                title: '基础表格',
            },
            component: () => import(/* webpackChunkName: "table" */ '../../views/table/basetable.vue'),
        },
        {
            path: '/table-editor',
            name: 'table-editor',
            meta: {
                title: '可编辑表格',
            },
            component: () => import(/* webpackChunkName: "table-editor" */ '../../views/table/table-editor.vue'),
        },
        {
            path: '/import',
            name: 'import',
            meta: {
                title: '导入Excel',
            },
            component: () => import(/* webpackChunkName: "import" */ '../../views/table/import.vue'),
        },
        {
            path: '/export',
            name: 'export',
            meta: {
                title: '导出Excel',
            },
            component: () => import(/* webpackChunkName: "export" */ '../../views/table/export.vue'),
        },
    ],
};

export default table;
