import { defineStore } from "pinia";
import { fetchPermissionPage } from "@/api/login";

export interface UserInfo {
  id: number;
  accountType: string;
  userCode: string;
  displayName: string;
  avatar: string;
}

// 登录接口 /v1/auth/login 返回的 data 结构
export interface LoginPayload {
  token: { name: string; value: string; expiresIn: number };
  upstream?: { token: string; expiresIn: number; expiresAt: number };
  user: UserInfo;
  superAdmin: boolean;
  roles: string[];
  permissions: string[];
}

const USER_KEY = "user-info";

const readInfo = (): LoginPayload | null => {
  try {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

export const useUserStore = defineStore("user", {
  state: () => ({
    // 整个登录返回 data 原样保存（token / upstream / user / superAdmin / roles / permissions）
    info: readInfo(),
    // 拦截器读 localStorage.token，这里保留字符串方便用
    token: localStorage.getItem("token") || "",
    permissionslist: [],
  }),
  getters: {
    isLogin: (s) => !!s.token,
    user: (s) => s.info?.user ?? null,
    superAdmin: (s) => s.info?.superAdmin ?? false,
    roles: (s) => s.info?.roles ?? [],
    permissions: (s) => s.info?.permissions ?? [],
    displayName: (s) =>
      s.info?.user?.displayName || localStorage.getItem("vuems_name") || "",
    avatar: (s) => s.info?.user?.avatar || "",
  },
  actions: {
    // 登录成功后调用：整个 data 原样持久化
    setLogin(payload: LoginPayload) {
      this.info = payload;
      this.token = payload.token.value;

      localStorage.setItem(USER_KEY, JSON.stringify(payload));
      localStorage.setItem("token", payload.token.value);
      localStorage.setItem(
        "vuems_name",
        payload.user.displayName || payload.user.userCode,
      );
    },
    clearLogin() {
      this.info = null;
      this.token = "";

      localStorage.removeItem(USER_KEY);
      localStorage.removeItem("token");
      localStorage.removeItem("vuems_name");
    },
    async getpermissions() {
      const res: any = await fetchPermissionPage({});
      this.permissionslist = res.data?.permissions ?? [];
      console.log("this.permissionslist  ----->  ", this.permissionslist);
      // const rows: MenuRow[] = (res.data?.list ?? [])
      //   .filter((row: MenuRow) => row.isHide !== 1)
      //   .sort(
      //     (a: MenuRow, b: MenuRow) =>
      //       a.sortOrder - b.sortOrder || a.menuName.localeCompare(b.menuName),
      //   );
      // this.list = buildMenuTree(rows, buildPathResolver(rows));
      // this.routes = buildRouteDefs(this.list, rows);
      // this.loaded = true;
    },
  },
});
