import https from "@/utils/https";

const api = {
  facility: "/fac",
  facilitylocal: "http://localhost:8088", //本地代理
};
// 实时数据（dppmLayout）
export const fetchRealtimeData = (params?: Record<string, any>) => {
  return https.get(api.facility + "/dppmLayout/realtimeData", params, {
    headers: { t: "t" },
  });
};
export const fetchdppmUpData = (data?: Record<string, any>) => {
  return https.post(
    api.facility + "/dppmUpData/page?pageNum=1&pageSize=72",
    data,
    {
      headers: { t: "t" },
    },
  );
};
