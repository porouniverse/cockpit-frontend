import { defineStore } from 'pinia';
import { MenuItem } from '@/types/menu';

export const useMenuStore = defineStore('menu', {
    state: () => ({
        list: [] as MenuItem[],
    }),
    actions: {
        // 初始化菜单：目前使用本地路由生成的菜单
        initMenus(localMenus: MenuItem[]) {
            this.list = localMenus;
        },
        // 后期接入接口：菜单改为接口返回的数据，返回哪些就渲染哪些，没有的不渲染
        setMenus(menus: MenuItem[]) {
            this.list = menus;
        },
    },
});
