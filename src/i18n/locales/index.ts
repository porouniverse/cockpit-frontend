import common from "./common";
import login from "./login";
import demo from "./demo";
import sidebar from "./sidebar";
import header from "./header";
import menuConfig from "./menuConfig";
import cptConfig from "./cptConfig";
import employee from "./employee";

// 每个模块文件形如 { "zh-CN": {...}, en: {...} }
// 新增模块：在 locales/ 建 <模块>.ts，然后在这里为两种语言各加一行
export default {
  "zh-CN": {
    common: common["zh-CN"],
    login: login["zh-CN"],
    demo: demo["zh-CN"],
    sidebar: sidebar["zh-CN"],
    header: header["zh-CN"],
    menuConfig: menuConfig["zh-CN"],
    cptConfig: cptConfig["zh-CN"],
    employee: employee["zh-CN"],
  },
  en: {
    common: common.en,
    login: login.en,
    demo: demo.en,
    sidebar: sidebar.en,
    header: header.en,
    menuConfig: menuConfig.en,
    cptConfig: cptConfig.en,
    employee: employee.en,
  },
};
