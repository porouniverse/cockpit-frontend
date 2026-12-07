import { defineStore } from "pinia";
import { ref, watch } from "vue";

const STORAGE_KEYS = {
  sidebar: "layout-sidebar-visible",
  tabs: "layout-tabs-visible",
};

// localStorage 里没存过时走默认值 true
const readFlag = (key: string, fallback: boolean): boolean => {
  const value = localStorage.getItem(key);
  return value === null ? fallback : value === "1";
};

const writeFlag = (key: string, value: boolean) => {
  localStorage.setItem(key, value ? "1" : "0");
};

// 界面布局开关：控制侧边栏、标签页显隐，并持久化到 localStorage
export const useLayoutStore = defineStore("layout", () => {
  const sidebarVisible = ref(readFlag(STORAGE_KEYS.sidebar, true));
  const tabsVisible = ref(readFlag(STORAGE_KEYS.tabs, true));

  watch(sidebarVisible, (value) => writeFlag(STORAGE_KEYS.sidebar, value));
  watch(tabsVisible, (value) => writeFlag(STORAGE_KEYS.tabs, value));

  return { sidebarVisible, tabsVisible };
});
