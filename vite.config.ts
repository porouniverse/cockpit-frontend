import { defineConfig, loadEnv } from "vite";
import vue from "@vitejs/plugin-vue";
import VueSetupExtend from "vite-plugin-vue-setup-extend";
import AutoImport from "unplugin-auto-import/vite";
import Components from "unplugin-vue-components/vite";
import { ElementPlusResolver } from "unplugin-vue-components/resolvers";

// 缺省代理目标：测试环境（未配置 .env.development 时生效）
const DEFAULT_PROXY_TARGET = "http://10.114.160.30:8899";

export default defineConfig(({ mode }) => {
  // 第三个参数传 "" 表示读取全部变量（不限 VITE_ 前缀）供本配置文件使用；
  // 客户端侧仍只注入 VITE_ 前缀变量，见 .env.development.template
  const env = loadEnv(mode, ".", "");

  const proxyTarget = env.VITE_FACCOCKPIT_PROXY_TARGET || DEFAULT_PROXY_TARGET;

  // .env.development 为个人本地配置（已在 .gitignore 中），缺失时明确提示，
  // 避免静默回退到默认代理目标，造成"明明改了却没生效"的排查困难
  if (mode === "development" && !env.VITE_FACCOCKPIT_BASE_URL) {
    console.warn(
      `\n[env] 未读到开发环境变量，多半是缺少 .env.development\n` +
        `[env] 请执行：cp .env.development.template .env.development 后按需修改\n` +
        `[env] 当前已回退默认代理目标 ${DEFAULT_PROXY_TARGET}\n`
    );
  }

  console.log(`[proxy] /api -> ${proxyTarget} (mode: ${mode})`);

  return {
    base: "./",
    plugins: [
      vue(),
      VueSetupExtend(),
      AutoImport({
        resolvers: [ElementPlusResolver()],
      }),
      Components({
        resolvers: [ElementPlusResolver()],
      }),
    ],
    optimizeDeps: {
      include: ["schart.js"],
    },
    resolve: {
      alias: {
        "@": "/src",
        "~": "/src/assets",
      },
    },
    server: {
      host: "0.0.0.0",
      port: 8081,
      proxy: {
        "/api": {
          target: proxyTarget,
          changeOrigin: true,
          secure: false,
        },
      },
    },
    define: {
      __VUE_PROD_HYDRATION_MISMATCH_DETAILS__: "true",
      // vue-i18n 在 bundler 构建下的特性开关，避免运行时警告
      __VUE_I18N_FULL_INSTALL__: true,
      __VUE_I18N_LEGACY_API__: false,
      __INTLIFY_PROD_DEVTOOLS__: false,
    },
  };
});
