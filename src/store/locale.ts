import { defineStore } from "pinia";
import { i18n, getStoredLang, LOCALE_KEY, type Lang } from "@/i18n";

// 语言状态的唯一来源：同时驱动 vue-i18n（页面文案）和 App.vue 里的 el-config-provider（Element 组件文案）
export const useLocaleStore = defineStore("locale", {
  state: (): { lang: Lang } => ({ lang: getStoredLang() }),
  actions: {
    setLang(lang: Lang) {
      if (this.lang === lang) return;
      this.lang = lang;
      i18n.global.locale.value = lang;
      localStorage.setItem(LOCALE_KEY, lang);
    },
    toggleLang() {
      this.setLang(this.lang === "en" ? "zh-CN" : "en");
    },
  },
});
