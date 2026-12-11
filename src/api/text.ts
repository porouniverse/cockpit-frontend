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

// 只放开这几个菜单标识（取路由 name / 目录 index），其余菜单会被过滤掉
const MOCK_ALLOWED_MENUS: MenuPermissionNode[] = [
  { name: "dashboard" }, // 仪表盘
  { name: "configuration_menuConfig" }, // 配置 / 菜单配置
  { name: "equipmentAsset_home" }, // 设备与资产
  { name: "energyPower_home" }, // 能源与供电
];

export const fetchMockMenuPermissions = (username?: string) => {
  // 接真实接口后按账号返回标识即可；返回 [{ name: "*" }] 则恢复为全部放开
  return Promise.resolve({ code: 200, data: MOCK_ALLOWED_MENUS });
  // return Promise.resolve({ code: 200, data: [{ name: "*" }] });
};

// export const fetchData = () => {
//     return request({
//         url: './mock/table.json',
//         method: 'get'
//     });
// };

// export const fetchUserData = () => {
//     return request({
//         url: './mock/user.json',
//         method: 'get'
//     });
// };
