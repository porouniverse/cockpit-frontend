import { MenuModule } from "@/types/menu";

const fireCompliance: MenuModule = {
  enabled: true,
  order: 2,
  type: "directory",
  title: "消防与合规",
  icon: "FirstAidKit",
  index: "fireCompliance",
  routes: [
    {
      path: "/fire-compliance",
      name: "fireCompliance_home",
      meta: {
        title: "首页",
        type: "menu",
      },
      component: () => import("@/views/fireCompliance/index.vue"),
    },
  ],
};

export default fireCompliance;
