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

// 初始化侧边栏菜单（后续可替换为接口数据）
useMenuStore(pinia).initMenus(localMenus);

app.use(router);

// 注册elementplus图标
for (const [key, component] of Object.entries(ElementPlusIconsVue)) {
  app.component(key, component);
}

app.mount("#app");

// 大屏自适应：以 1920x1080 设计稿等比缩放整个应用
autofit.init(
  {
    el: "#app",
    dw: 1920,
    dh: 1080,
    resize: true,
    transition: 0.3,
  },
  false,
);
