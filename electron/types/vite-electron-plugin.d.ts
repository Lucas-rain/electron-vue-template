/* eslint-disable @typescript-eslint/no-explicit-any */
declare module "vite-electron-plugin" {
  const plugin: any;
  export default plugin;
}

declare module "vite-electron-plugin/plugin" {
  export const customStart: (...args: any[]) => any;
  export const loadViteEnv: (...args: any[]) => any;
}
