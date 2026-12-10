import { MenuModule } from "@/types/menu";

const costControl: MenuModule = {
  enabled: true,
  order: 7,
  type: "directory",
  title: "Cost Control",
  icon: "Money",
  index: "costControl",
  routes: [
    {
      path: "/cost-control",
      name: "costControl_home",
      meta: {
        title: "首页",
        type: "menu",
      },
      component: () => import("@/views/costControl/index.vue"),
    },
  ],
};

export default costControl;
