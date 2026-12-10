import serviceOne from "@/https/serviceOne";

const api = {
  facility: "/fac",
  facilitylocal: "http://localhost:8088", //本地代理
};
// 实时数据（dppmLayout）
export const fetchRealtimeData = (params?: Record<string, any>) => {
  return serviceOne.get(api.facility + "/dppmLayout/realtimeData", params, {});
};
export const fetchdppmUpData = (data?: Record<string, any>) => {
  return serviceOne.post(
    api.facility + "/dppmUpData/page?pageNum=1&pageSize=72",
    data,
    {},
  );
};

/**
 * 模拟后端返回菜单权限数据（不发请求，直接返回）
 * name 对应本地路由的 name；分组节点对应 modules 里的 index
 * 只返回标识，标题/图标/路径仍由本地菜单提供
 */
export interface MenuPermissionNode {
  name: string;
  children?: MenuPermissionNode[];
}

export const fetchMockMenuPermissions = (username?: string) => {
  const allMenus: MenuPermissionNode[] = [
    { name: "dashboard" },
    {
      name: "system",
      children: [{ name: "system-user" }],
    },
    {
      name: "components",
      children: [
        { name: "forms" },
        { name: "upload" },
        { name: "carousel" },
        { name: "calendar" },
        { name: "watermark" },
        { name: "tour" },
        { name: "steps" },
        { name: "statistic" },
        { name: "editor" },
        { name: "markdown" },
      ],
    },
    {
      name: "table",
      children: [
        { name: "basetable" },
        { name: "table-editor" },
        { name: "import" },
        { name: "export" },
      ],
    },
    { name: "icon" },
    { name: "theme" },
    {
      name: "extra",
      children: [{ name: "ucenter" }],
    },
    {
      name: "text",
      children: [{ name: "aa" }, { name: "bb" }],
    },
    {
      name: "chart",
      children: [{ name: "echarts" }, { name: "schart" }],
    },
    {
      name: "archspace",
      children: [{ name: "archspace_architecture" }],
    },
  ];

  // test 账号：只有系统首页和测试下的两个图表
  //   if (username === "test") {
  //     return Promise.resolve({
  //       code: 200,
  //       data: [
  //         { name: "dashboard" },
  //         {
  //           name: "TextCallNode",
  //           children: [{ name: "schart" }, { name: "echarts" }],
  //         },
  //       ],
  //     });
  //   }

  // sub 账号：只有组件下的表单
  //   if (username === "sub") {
  //     return Promise.resolve({
  //       code: 200,
  //       data: [{ name: "components", children: [{ name: "forms" }] }],
  //     });
  //   }

  // 模拟异步返回（Promise 形式，方便页面 await）
  return Promise.resolve({ code: 200, data: allMenus });
};
