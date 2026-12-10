import { MenuModule } from "@/types/menu";

// 多层级示例：
// 测试(目录)
// ├── aa图表(菜单)            /aa
// └── 子目录(目录)
//     └── 孙目录(目录)
//         └── bb图表(菜单)     /bb
const text: MenuModule = {
  enabled: true,
  order: 11,
  type: "directory",
  title: "测试",
  icon: "PieChart",
  index: "text",
  // 本层的菜单页
  routes: [
    {
      path: "/aa",
      name: "aa",
      meta: {
        title: "aa图表",
        type: "menu",
      },
      component: () => import("@/views/text/a.vue"),
    },
  ],
  // 下一层目录，可继续嵌套
  children: [
    {
      type: "directory",
      title: "子目录",
      icon: "Folder",
      index: "text-sub",
      // 只有 children、没有 routes 的纯目录
      children: [
        {
          type: "directory",
          title: "孙目录",
          icon: "FolderOpened",
          index: "text-sub-sub",
          routes: [
            {
              path: "/bb",
              name: "bb",
              meta: {
                title: "bb图表",
                type: "menu",
              },
              component: () => import("@/views/text/b.vue"),
            },
          ],
        },
      ],
    },
  ],
};

export default text;
