import { app } from "electron";

import { enUS } from "./resources/en-US";
import { zhCN } from "./resources/zh-CN";

export type AppLang = "zh-CN" | "en-US";

type MessageSchema = typeof enUS;

const resources: Record<AppLang, MessageSchema> = {
  "en-US": enUS,
  "zh-CN": zhCN,
};

const envLang = process.env.APP_LANG === "zh-CN" || process.env.APP_LANG === "en-US"
  ? process.env.APP_LANG
  : undefined;

let currentLang: AppLang = (envLang as AppLang) || (app.getLocale().toLowerCase().startsWith("zh") ? "zh-CN" : "en-US");

const getObjectValue = (obj: Record<string, unknown>, path: string): string => {
  const keys = path.split(".");
  let target: unknown = obj;

  for (const key of keys) {
    if (typeof target !== "object" || target === null || !(key in target)) {
      return path;
    }
    target = (target as Record<string, unknown>)[key];
  }

  return typeof target === "string" ? target : path;
};

export const getLanguage = () => currentLang;

export const setLanguage = (lang: AppLang) => {
  currentLang = lang;
};

export const t = (path: string) => getObjectValue(resources[currentLang] as Record<string, unknown>, path);
