import { MenuModule } from "@/types/menu";

const TextCallNode: MenuModule = {
  enabled: false,
  order: 8,
  title: "测试",
  icon: "PieChart",
  index: "TextCallNode",
  routes: [
    {
      path: "/schart",
      name: "schart",
      meta: {
        title: "schart图表",
      },
      component: () =>
        import(/* webpackChunkName: "schart" */ "../../views/chart/schart.vue"),
    },
    {
      path: "/echarts",
      name: "echarts",
      meta: {
        title: "echarts图表",
      },
      component: () =>
        import(
          /* webpackChunkName: "echarts" */ "../../views/chart/echarts.vue"
        ),
    },
  ],
};

export default TextCallNode;
