import { MenuModule } from "@/types/menu";

const energyPower: MenuModule = {
  enabled: true,
  order: 3,
  type: "directory",
  title: "能源与供电",
  icon: "Lightning",
  index: "energyPower",
  routes: [
    {
      path: "/energy-power",
      name: "energyPower_home",
      meta: {
        title: "首页",
        type: "menu",
      },
      component: () => import("@/views/energyPower/index.vue"),
    },
  ],
};

export default energyPower;
