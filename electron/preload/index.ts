import { contextBridge, ipcRenderer } from "electron";

type RendererCrashPayload = {
  reason: string;
  exitCode: number;
};

const electronAPI = {
  getVersion: () => process.versions.electron,
  getAppEnv: () => process.env.VITE_APP_ENV ?? process.env.NODE_ENV ?? "development",
  authWindowControl: (action: "minimize" | "close") =>
    ipcRenderer.invoke("auth:window-control", action) as Promise<boolean>,
  ipcInvoke: <T = unknown>(channel: string, ...args: unknown[]) =>
    ipcRenderer.invoke(channel, ...args) as Promise<T>,
  onLanguageChanged: (handler: (lang: "zh-CN" | "en-US") => void) => {
    const listener = (_event: Electron.IpcRendererEvent, lang: "zh-CN" | "en-US") => {
      handler(lang);
    };
    ipcRenderer.on("app:language-changed", listener);
    return () => ipcRenderer.removeListener("app:language-changed", listener);
  },
  onRendererCrash: (handler: (payload: RendererCrashPayload) => void) => {
    const listener = (_event: Electron.IpcRendererEvent, payload: RendererCrashPayload) => {
      handler(payload);
    };
    ipcRenderer.on("app:renderer-crash", listener);
    return () => ipcRenderer.removeListener("app:renderer-crash", listener);
  },
  onRendererUnresponsive: (handler: () => void) => {
    const listener = () => {
      handler();
    };
    ipcRenderer.on("app:renderer-unresponsive", listener);
    return () => ipcRenderer.removeListener("app:renderer-unresponsive", listener);
  },
};

contextBridge.exposeInMainWorld("electronAPI", electronAPI);
