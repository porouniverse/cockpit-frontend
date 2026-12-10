import { MenuModule } from "@/types/menu";

const envMaintenance: MenuModule = {
  enabled: true,
  order: 4,
  type: "directory",
  title: "生产环境维护",
  icon: "Tools",
  index: "envMaintenance",
  routes: [
    {
      path: "/env-maintenance",
      name: "envMaintenance_home",
      meta: {
        title: "首页",
        type: "menu",
      },
      component: () => import("@/views/envMaintenance/index.vue"),
    },
  ],
};

export default envMaintenance;
