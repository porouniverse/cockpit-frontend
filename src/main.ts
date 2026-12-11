import { createApp } from "vue";
import { createPinia } from "pinia";
import * as ElementPlusIconsVue from "@element-plus/icons-vue";
import { fitApp } from "./utils/autofit";
import { useUserStore } from "./store/user";
import App from "./App.vue";
import router from "./router";
import { i18n } from "./i18n";
import { notifyUnauthorized } from "./https/unauthorized";
import "element-plus/dist/index.css";
import "element-plus/theme-chalk/dark/css-vars.css";
import "./assets/css/icon.css";

const app = createApp(App);
const pinia = createPinia();
app.use(pinia);
app.use(i18n);

app.use(router);

// 注册elementplus图标
for (const [key, component] of Object.entries(ElementPlusIconsVue)) {
  app.component(key, component);
}

// 菜单与动态路由由路由守卫（ensureMenusReady）在首次导航前加载，这里只负责挂载
const boot = async () => {
  // 每次都刷新一次权限（登录页没有 token，不请求）
  if (localStorage.getItem("token")) {
    // 失败即视为登录态失效：交给统一出口清态并跳登录页（与拦截器同一条路径，重复调用无副作用）
    useUserStore()
      .getpermissions()
      .catch(() => notifyUnauthorized());
  }
  app.mount("#app");
  // 大屏自适应：autofit 默认缩放 #app；进入全屏时目标会切换成全屏元素（见 utils/autofit.ts）
  fitApp();
};

boot();
