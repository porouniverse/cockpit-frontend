import { defineStore } from "pinia";
import { fetchPermissionPage } from "@/api/login";
import { clearSession } from "@/https/unauthorized";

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

      // 与 http 层共用一处清态逻辑，避免漏清某个键导致"看着已登录、其实已失效"
      clearSession();
    },
    /**
     * 刷新按钮级权限（`/v1/auth/profile`）。
     *
     * profile 与登录响应同源（后端都是 `AuthzSnapshot`），返回 user / superAdmin / roles / permissions，
     * 所以结果必须合并回 `info` 并重新持久化 —— 否则"改了角色授权 → 刷新页面"时，
     * `usePermission().has()` 读到的还是登录当时的旧集合，必须退出重登才生效。
     */
    async getpermissions() {
      const res: any = await fetchPermissionPage({});
      const profile = res?.data;
      if (!profile) return;

      if (this.info) {
        this.info = {
          ...this.info,
          user: profile.user ?? this.info.user,
          superAdmin: profile.superAdmin ?? this.info.superAdmin,
          roles: profile.roles ?? [],
          permissions: profile.permissions ?? [],
        };
        localStorage.setItem(USER_KEY, JSON.stringify(this.info));
      }
      // 保留旧字段：仍有页面在读 permissionslist，统一成 profile 的权限码
      this.permissionslist = profile.permissions ?? [];
    },
  },
});
