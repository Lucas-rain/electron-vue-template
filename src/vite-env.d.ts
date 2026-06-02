/// <reference types="vite/client" />

declare const __VITE_API_URL__: string;

declare module "*.vue" {
  import type { DefineComponent } from "vue";
  const component: DefineComponent<object, object, unknown>;
  export default component;
}
