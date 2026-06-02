import { LocaleString } from "../store/type";
import localforage from "localforage";

// 常用配置项
localforage.config({
  driver: localforage.INDEXEDDB, // 可指定驱动顺序或强制使用某驱动[reference:0]
  name: "MyAppDB", // 数据库名称[reference:1]
  storeName: "userData", // 数据仓库名称[reference:2]
  version: 1.0, // 数据库版本号[reference:3]
  description: "App 的本地存储", // 数据库描述[reference:4]
});

export const setToken = (token: string) => localforage.setItem("IM_TOKEN", token);
export const setLocale = (locale: string) => localStorage.setItem("IM_LOCALE", locale);

export const getToken = async () => await localforage.getItem("IM_TOKEN");
export const getLocale = (): LocaleString =>
  window.electronAPI?.ipcSendSync("getKeyStoreSync", { key: "language" }) ||
  (localStorage.getItem("IM_LOCALE") as LocaleString) ||
  window.navigator.language ||
  "en-US";
