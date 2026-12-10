import { MenuModule } from "@/types/menu";

const configuration: MenuModule = {
  enabled: true,
  order: 13,
  type: "directory",
  title: "配置",
  icon: "PieChart",
  index: "configuration",
  // 本层的菜单页
  routes: [
    {
      path: "/configuration/personnelConfig",
      name: "configuration_personnelConfig",
      meta: {
        title: "人员配置",
        type: "menu",
      },
      component: () =>
        import("@/views/configuration/personnelConfig/index.vue"),
    },
    {
      path: "/configuration/menuConfig",
      name: "configuration_menuConfig",
      meta: {
        title: "菜单配置",
        type: "menu",
      },
      component: () => import("@/views/configuration/menuConfig/index.vue"),
    },
  ],
};

export default configuration;
