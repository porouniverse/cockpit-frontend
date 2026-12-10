import { MenuModule } from "@/types/menu";

const digitalFac: MenuModule = {
  enabled: true,
  order: 8,
  type: "directory",
  title: "Digital Facility Capability",
  icon: "Monitor",
  index: "digitalFac",
  routes: [
    {
      path: "/digital-fac",
      name: "digitalFac_home",
      meta: {
        title: "首页",
        type: "menu",
      },
      component: () => import("@/views/digitalFac/index.vue"),
    },
  ],
};

export default digitalFac;
