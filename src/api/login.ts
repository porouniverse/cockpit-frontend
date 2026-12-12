import faccockpit from "@/https/faccockpit";

// const api = {
//   facility: "/fac",
//   facilitylocal: "http://localhost:8088", //本地代理
// };
// 登录
// export const fetchRealtimeData = (params?: Record<string, any>) => {
//   return serviceOne.get(api.facility + "/dppmLayout/realtimeData", params, {});
// };
// 登录
export const faccockpitlogin = (data?: Record<string, any>) => {
  return faccockpit.post("/v1/auth/login", data, {});
};
// 登出
export const faccockpitlogout = (data?: Record<string, any>) => {
  return faccockpit.post("/v1/auth/logout", data, {});
};
// 获取当前账号档案（用户 + superAdmin + roles + permissions），供刷新后重建按钮级权限
export const fetchPermissionPage = (params?: Record<string, any>) => {
  return faccockpit.get("/v1/auth/profile", params, {});
};

// 演示页（views/text/a.vue）保留的分页调用：菜单管理分页接口，需要 cockpit.cptFrontendMenu.page 权限
export const faccockpitPermissionPage = (data?: Record<string, any>) => {
  return faccockpit.post("/v1/admin/cptFrontendMenu/page", data, {});
};
