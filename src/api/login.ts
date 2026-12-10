import faccockpit from "@/https/faccockpit";

// const api = {
//   facility: "/fac",
//   facilitylocal: "http://localhost:8088", //本地代理
// };
// 登录
// export const fetchRealtimeData = (params?: Record<string, any>) => {
//   return serviceOne.get(api.facility + "/dppmLayout/realtimeData", params, {});
// };
export const faccockpitlogin = (data?: Record<string, any>) => {
  return faccockpit.post("/v1/auth/login", data, {});
};
