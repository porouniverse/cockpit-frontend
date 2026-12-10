import { defineConfig, loadEnv } from "vite";
import vue from "@vitejs/plugin-vue";
import VueSetupExtend from "vite-plugin-vue-setup-extend";
import AutoImport from "unplugin-auto-import/vite";
import Components from "unplugin-vue-components/vite";
import { ElementPlusResolver } from "unplugin-vue-components/resolvers";

export default defineConfig(({ mode }) => {
  // /api 代理目标：优先读 .env.<mode> 的 VITE_FACCOCKPIT_PROXY_TARGET，
  // 方便本地对接后端开发工程（127.0.0.1:8899）或切到测试环境，无需改代码
  const env = loadEnv(mode, process.cwd(), "");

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
          target: env.VITE_FACCOCKPIT_PROXY_TARGET || "http://10.114.160.30:8899",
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
