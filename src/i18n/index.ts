import enUS from "./resources/en-US";
import zhCN from "./resources/zh-CN";

export const i18nResources = {
  "en-US": enUS,
  "zh-CN": zhCN,
} as const;

export type I18nLang = keyof typeof i18nResources;
export type I18nKey = keyof typeof enUS;
