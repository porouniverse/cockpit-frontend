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
// 获取当前账号权限
export const fetchPermissionPage = (params?: Record<string, any>) => {
  return faccockpit.get("/v1/auth/profile", params, {});
};

// 模拟，可不要
export const faccockpitPermissionPage = (data?: Record<string, any>) => {
  return faccockpit.post("/v1/admin/cptFrontendMenu/page", data, {});
};
