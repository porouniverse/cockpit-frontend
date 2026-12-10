import { defineStore } from "pinia";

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

const readUser = (): UserInfo | null => {
  try {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

export const useUserStore = defineStore("user", {
  state: () => ({
    token: localStorage.getItem("token") || "",
    user: readUser(),
    superAdmin: false,
    roles: [] as string[],
    permissions: [] as string[],
  }),
  getters: {
    isLogin: (s) => !!s.token,
    displayName: (s) => s.user?.displayName || localStorage.getItem("vuems_name") || "",
    avatar: (s) => s.user?.avatar || "",
  },
  actions: {
    // 登录成功后调用：同步内存状态并持久化，拦截器仍读 localStorage.token
    setLogin(payload: LoginPayload) {
      this.token = payload.token.value;
      this.user = payload.user;
      this.superAdmin = payload.superAdmin;
      this.roles = payload.roles ?? [];
      this.permissions = payload.permissions ?? [];

      localStorage.setItem("token", payload.token.value);
      localStorage.setItem(USER_KEY, JSON.stringify(payload.user));
      localStorage.setItem(
        "vuems_name",
        payload.user.displayName || payload.user.userCode,
      );
    },
    clearLogin() {
      this.token = "";
      this.user = null;
      this.superAdmin = false;
      this.roles = [];
      this.permissions = [];

      localStorage.removeItem("token");
      localStorage.removeItem(USER_KEY);
      localStorage.removeItem("vuems_name");
    },
  },
});
