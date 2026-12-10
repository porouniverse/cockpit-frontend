import { computed } from "vue";
import { useI18n } from "vue-i18n";
import { useLocaleStore } from "@/store/locale";

// 组件里一行拿到翻译和语言切换，省去每次 useI18n + useLocaleStore 的样板。
// 内部调用了 useI18n，必须在 setup 中调用（和普通 hook 一致）。
export function useTranslate() {
  const { t, te, locale } = useI18n();
  const localeStore = useLocaleStore();

  return {
    // t：翻译文案；te：判断某语言包里是否存在 key（配合 t 做回退）
    t,
    te,
    locale,
    // 当前语言与应用内切换（同时驱动 Element Plus 的 locale）
    lang: computed(() => localeStore.lang),
    setLang: localeStore.setLang,
    toggleLang: localeStore.toggleLang,
  };
}
