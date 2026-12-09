import { computed } from "vue";
import { useThemeStore } from "@/store/theme";

// 跟随主题的文字色：日间黑色、夜间白色；传参可换成其他颜色
export function useThemeTextColor(light = "#000000ff", dark = "#ffffffff") {
  const themeStore = useThemeStore();
  const isDark = computed(() => themeStore.mode === "dark");
  const textColor = computed(() => (isDark.value ? dark : light));
  return { isDark, textColor };
}
