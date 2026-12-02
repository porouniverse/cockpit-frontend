import { RouteRecordRaw } from 'vue-router';
import { MenuItem, MenuModule } from '@/types/menu';

const getTitle = (route: RouteRecordRaw) => (route.meta?.title as string) || route.path;

// 把菜单模块转换为侧边栏菜单结构
export function buildMenus(modules: MenuModule[]): MenuItem[] {
    return modules.map((mod) => {
        if (mod.title) {
            const groupId = mod.index || mod.title;
            return {
                id: groupId,
                title: mod.title,
                index: groupId,
                icon: mod.icon,
                children: mod.routes.map((route) => ({
                    id: String(route.name ?? route.path),
                    title: getTitle(route),
                    index: route.path,
                })),
            };
        }
        const route = mod.routes[0];
        return {
            id: String(route.name ?? route.path),
            title: getTitle(route),
            index: route.path,
            icon: mod.icon,
        };
    });
}
