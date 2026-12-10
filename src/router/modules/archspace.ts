import { MenuModule } from "@/types/menu";

// 多层级示例：
// 测试(目录)
// ├── aa图表(菜单)            /aa
// └── 子目录(目录)
//     └── 孙目录(目录)
//         └── bb图表(菜单)     /bb
const archspace: MenuModule = {
  enabled: true,
  order: 6,
  type: "directory",
  title: "建筑与空间",
  icon: "PieChart",
  index: "archspace",
  // 本层的菜单页
  routes: [
    {
      path: "/archspace/architecture",
      name: "archspace_architecture",
      meta: {
        title: "建筑",
        type: "menu",
      },
      component: () => import("@/views/archspace/architecture/index.vue"),
    },
  ],
};

export default archspace;
