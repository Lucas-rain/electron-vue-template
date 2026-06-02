/* eslint-disable @typescript-eslint/no-explicit-any */
export interface IElectronAPI {
  getVersion: () => string;
  getAppEnv: () => string;
  authWindowControl: (action: "minimize" | "close") => Promise<boolean>;
  onLanguageChanged: (handler: (lang: "zh-CN" | "en-US") => void) => () => void;
  onRendererCrash: (handler: (payload: { reason: string; exitCode: number }) => void) => () => void;
  onRendererUnresponsive: (handler: () => void) => () => void;
  getDataPath: (key: DataPath) => string;
  getPlatform: () => Platform;
  getSystemVersion: () => string;
  subscribe: (channel: string, callback: (...args: any[]) => void) => () => void;
  subscribeOnce: (channel: string, callback: (...args: any[]) => void) => void;
  unsubscribeAll: (channel: string) => void;
  ipcInvoke: <T = unknown>(channel: string, ...arg: any) => Promise<T>;
  ipcSendSync: <T = unknown>(channel: string, ...arg: any) => T;
  saveFileToDisk: (params: { file: File; sync?: boolean }) => Promise<string>;
  getFileByPath: (filePath: string) => Promise<File | null>;
}

declare global {
  interface Window {
    electronAPI?: IElectronAPI;
    _$_clear?: () => void;
  }
}

export {};
