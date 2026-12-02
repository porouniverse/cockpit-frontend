import { RouteRecordRaw } from 'vue-router';

// 每个 modules/*.ts 导出的菜单模块
export interface MenuModule {
    enabled?: boolean; // 为 true 才会被 index.ts 收集，未完成的文件保持 false/不填
    order?: number; // 菜单排序
    title?: string; // 分组标题；不填视为叶子菜单，直接用路由 meta.title
    icon?: string; // 菜单图标
    index?: string; // 分组唯一标识
    routes: RouteRecordRaw[];
}

// 侧边栏渲染用的菜单项
export interface MenuItem {
    id: string;
    title: string;
    index: string;
    icon?: string;
    children?: MenuItem[];
}
