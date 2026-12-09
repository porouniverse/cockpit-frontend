import { createApp } from "vue";
import { createPinia } from "pinia";
import * as ElementPlusIconsVue from "@element-plus/icons-vue";
import { fitApp } from "./utils/autofit";
import App from "./App.vue";
import router, { localMenus } from "./router";
import { i18n } from "./i18n";
import { useMenuStore } from "./store/menu";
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

// 先加载菜单再挂载，刷新后首屏菜单与账号权限一致
const boot = async () => {
  const menuStore = useMenuStore(pinia);
  menuStore.initMenus(localMenus);

  const currentUser = localStorage.getItem("vuems_name");
  if (currentUser) {
    await menuStore.loadMenus(currentUser);
  }

  app.mount("#app");
  // 大屏自适应：autofit 默认缩放 #app；进入全屏时目标会切换成全屏元素（见 utils/autofit.ts）
  fitApp();
};

boot();
