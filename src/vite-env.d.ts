/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_SERVICE_ONE_BASE_URL: string;
  readonly VITE_FACCOCKPIT_BASE_URL: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

declare module "*.vue" {
  import type { DefineComponent } from "vue";
  const component: DefineComponent<{}, {}, any>;
  export default component;
}

declare module "vue-schart";
declare module "nprogress";
