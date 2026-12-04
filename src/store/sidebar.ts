import { setProperty } from "@/utils";
import { defineStore } from "pinia";

export const useSidebarStore = defineStore("sidebar", {
  state: () => {
    return {
      collapse: false,
      bgColor: localStorage.getItem("sidebar-bg-color") || "#324157",
      textColor: localStorage.getItem("sidebar-text-color") || "#bfcbd9",
    };
  },
  getters: {},
  actions: {
    // 启动时把已保存的菜单颜色同步到 CSS 变量，供 sidebar.vue 的样式使用
    initColors() {
      setProperty("--sidebar-bg-color", this.bgColor);
      setProperty("--sidebar-text-color", this.textColor);
    },
    handleCollapse() {
      this.collapse = !this.collapse;
    },
    setBgColor(color: string) {
      this.bgColor = color;
      setProperty("--sidebar-bg-color", color);
      localStorage.setItem("sidebar-bg-color", color);
    },
    setTextColor(color: string) {
      this.textColor = color;
      setProperty("--sidebar-text-color", color);
      localStorage.setItem("sidebar-text-color", color);
    },
  },
});
