import { createApp } from "vue";
import { createPinia } from "pinia";
import * as ElementPlusIconsVue from "@element-plus/icons-vue";
import autofit from "autofit.js";
import App from "./App.vue";
import router, { localMenus } from "./router";
import { useMenuStore } from "./store/menu";
import "element-plus/dist/index.css";
import "./assets/css/icon.css";

const app = createApp(App);
const pinia = createPinia();
app.use(pinia);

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

  // 大屏自适应：以 1920x1080 设计稿等比缩放整个应用
  autofit.init(
    {
      el: "#app",
      dw: 2000,
      dh: 1000,
      resize: true,
      transition: 0.3,
    },
    false,
  );
};

boot();
