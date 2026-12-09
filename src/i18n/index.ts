import { createI18n } from "vue-i18n";
import messages from "./locales";

export type Lang = "zh-CN" | "en";

export const LOCALE_KEY = "locale";

export function getStoredLang(): Lang {
  return localStorage.getItem(LOCALE_KEY) === "en" ? "en" : "zh-CN";
}

export const i18n = createI18n({
  legacy: false,
  locale: getStoredLang(),
  fallbackLocale: "zh-CN",
  messages,
});
