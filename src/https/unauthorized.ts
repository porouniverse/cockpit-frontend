/**
 * 登录态失效的统一出口。
 *
 * <h2>为什么要有这个模块</h2>
 * 之前两个 axios 实例各自在 401 里写 `window.location.href = "/login"`，
 * 而且只清 `vuems_name`、**不清 `token`**。结果是：
 * 整页重载 → `main.ts` 见 token 还在又请求 `/v1/auth/profile` → 再 401 → 再重载；
 * 同时路由守卫也会因为 token 在而再请求菜单，等于每轮点两把火。
 * 实测 9 秒内整页导航 117 次，页面完全不可用。
 *
 * <h2>现在的约定</h2>
 * 401 只做两件事：清干净本地登录态 + 交给路由做**客户端跳转**（不整页刷新）。
 * 同一 token 只处理一次，防止并发请求（profile + pageAll）同时触发重复跳转。
 */

/** 记录"某个 token 已经触发过踢出"的 sessionStorage key 前缀 */
const REDIRECT_KEY_PREFIX = "auth:redirected:";

/** 清干净本地登录态：token / 用户信息 / 兼容旧字段 */
export function clearSession() {
  localStorage.removeItem("token");
  localStorage.removeItem("user-info");
  localStorage.removeItem("vuems_name");
}

type UnauthorizedHandler = () => void;

let handler: UnauthorizedHandler | null = null;

/**
 * 注册踢出处理器（由 router 在创建后注册）。
 * 不注册时退化为整页跳转——但仍保证只在"当前不在 /login"时才跳。
 */
export function registerUnauthorizedHandler(fn: UnauthorizedHandler) {
  handler = fn;
}

/**
 * 通知登录态已失效：清态 + 跳登录页（每个 token 只跳一次）。
 *
 * 注意调用方要先完成自己的错误提示，这里只管状态与跳转。
 */
export function notifyUnauthorized() {
  const token = localStorage.getItem("token");
  clearSession();

  if (token) {
    const key = REDIRECT_KEY_PREFIX + token.slice(0, 12);
    if (sessionStorage.getItem(key)) {
      // 同一 token 的 401 已经处理过：不再跳转，避免并发请求引发多次导航
      return;
    }
    sessionStorage.setItem(key, "1");
  }

  if (handler) {
    handler();
    return;
  }

  // 兜底：没有注册处理器时整页跳转，但绝不在登录页上重复加载自己
  if (window.location.pathname !== "/login") {
    window.location.replace("/login");
  }
}
