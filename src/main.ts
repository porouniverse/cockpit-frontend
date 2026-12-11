import { createApp } from "vue";
import { createPinia } from "pinia";
import * as ElementPlusIconsVue from "@element-plus/icons-vue";
import { fitApp } from "./utils/autofit";
import App from "./App.vue";
import router from "./router";
import { i18n } from "./i18n";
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
  app.mount("#app");
  // 大屏自适应：autofit 默认缩放 #app；进入全屏时目标会切换成全屏元素（见 utils/autofit.ts）
  fitApp();
};

boot();
