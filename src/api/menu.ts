import faccockpit from "@/https/faccockpit";

// 获取菜单
export const faccockpitMenuPage = (data?: Record<string, any>) => {
  return faccockpit.post("/v1/admin/cptFrontendMenu/pageAll", data, {});
};
