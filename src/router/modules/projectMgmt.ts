import { MenuModule } from "@/types/menu";

const projectMgmt: MenuModule = {
  enabled: true,
  order: 5,
  type: "directory",
  title: "项目管理",
  icon: "Tickets",
  index: "projectMgmt",
  routes: [
    {
      path: "/project-mgmt",
      name: "projectMgmt_home",
      meta: {
        title: "首页",
        type: "menu",
      },
      component: () => import("@/views/projectMgmt/index.vue"),
    },
  ],
};

export default projectMgmt;
