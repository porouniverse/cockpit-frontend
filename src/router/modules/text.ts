import { MenuModule } from "@/types/menu";

const text: MenuModule = {
  enabled: true,
  order: 8,
  title: "测试",
  icon: "PieChart",
  index: "text",
  routes: [
    {
      path: "/aa",
      name: "aa",
      meta: {
        title: "aa图表",
      },
      component: () => import("@/views/text/a.vue"),
    },
    {
      path: "/bb",
      name: "bb",
      meta: {
        title: "bb图表",
      },
      component: () => import("@/views/text/b.vue"),
    },
  ],
};

export default text;
