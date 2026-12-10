import { MenuModule } from "@/types/menu";

const equipmentAsset: MenuModule = {
  enabled: true,
  order: 1,
  type: "directory",
  title: "设备与资产",
  icon: "Box",
  index: "equipmentAsset",
  routes: [
    {
      path: "/equipment-asset",
      name: "equipmentAsset_home",
      meta: {
        title: "首页",
        type: "menu",
      },
      component: () => import("@/views/equipmentAsset/index.vue"),
    },
  ],
};

export default equipmentAsset;
