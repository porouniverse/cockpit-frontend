import { MenuModule } from "@/types/menu";

const chart: MenuModule = {
  enabled: true,
  order: 4,
  type: "directory",
  title: "图表",
  icon: "PieChart",
  index: "chart",
  routes: [
    {
      path: "/chart/schart",
      name: "schart",
      meta: {
        title: "schart图表",
        type: "menu",
      },
      // component: () => import(/* webpackChunkName: "schart" */ '../../views/chart/schart.vue'),
      component: () => import("@/views/chart/schart.vue"),
    },
    {
      path: "/chart/echarts",
      name: "echarts",
      meta: {
        title: "echarts图表",
        type: "menu",
      },
      component: () => import("@/views/chart/echarts.vue"),
    },
  ],
};

export default chart;
