import { BrowserWindow, app, dialog, globalShortcut, ipcMain } from "electron";
import { createAuthWindow, createMainWindow, getAuthWindow, getMainWindow, toggleDevTools } from "./window";
import { setGlobalPaths, setSingleInstance } from "./app";
import { type AppLang, getLanguage, setLanguage } from "../i18n";
import { refreshAppMenu } from "./menu";
import { refreshTray, setupTray } from "./tray";

const normalizeError = (error: unknown) => {
  if (error instanceof Error) {
    return `${error.name}: ${error.message}\n${error.stack ?? ""}`.trim();
  }

  return String(error);
};

const reportMainProcessError = (title: string, error: unknown) => {
  const message = normalizeError(error);
  console.error(`[main] ${title}:`, message);

  if (app.isReady()) {
    dialog.showErrorBox(title, message);
  }
};

const registerGlobalExceptionHandlers = () => {
  process.on("uncaughtException", (error) => {
    reportMainProcessError("Main Process Uncaught Exception", error);
  });

  process.on("unhandledRejection", (reason) => {
    reportMainProcessError("Main Process Unhandled Rejection", reason);
  });
};

// 启动前置：单实例锁与全局路径配置。
setSingleInstance();
setGlobalPaths();
registerGlobalExceptionHandlers();

// 统一主窗口显示逻辑：无实例则创建，有实例则激活并聚焦。
const showPrimaryWindow = () => {
  const currentMainWindow = getMainWindow();
  if (currentMainWindow) {
    currentMainWindow.show();
    currentMainWindow.focus();
    return;
  }

  const currentAuthWindow = getAuthWindow();
  if (currentAuthWindow) {
    currentAuthWindow.show();
    currentAuthWindow.focus();
    return;
  }

  createAuthWindow();
};

const refreshShell = () => {
  const canOpenDevtools = !app.isPackaged;
  refreshAppMenu(getMainWindow(), canOpenDevtools, applyLanguage);
  refreshTray(showPrimaryWindow, applyLanguage);
};

// 语言切换入口：刷新菜单/托盘并通知渲染进程更新。
const applyLanguage = (lang: AppLang) => {
  setLanguage(lang);
  refreshShell();
  getMainWindow()?.webContents.send("app:language-changed", lang);
  getAuthWindow()?.webContents.send("app:language-changed", lang);
};

// 暴露语言相关 IPC，供渲染进程读取与更新应用语言。
ipcMain.removeHandler("app:get-language");
ipcMain.handle("app:get-language", () => getLanguage());

ipcMain.removeHandler("app:set-language");
ipcMain.handle("app:set-language", (_, lang: AppLang) => {
  if (lang !== "zh-CN" && lang !== "en-US") {
    return getLanguage();
  }

  applyLanguage(lang);
  return getLanguage();
});

ipcMain.removeHandler("auth:login-success");
ipcMain.handle("auth:login-success", () => {
  createMainWindow();
  refreshShell();
  return true;
});

ipcMain.removeHandler("auth:logout");
ipcMain.handle("auth:logout", () => {
  createAuthWindow();
  refreshShell();
  return true;
});

ipcMain.removeHandler("auth:window-control");
ipcMain.handle("auth:window-control", (event, action: "minimize" | "close") => {
  const senderWindow = BrowserWindow.fromWebContents(event.sender);
  const authWindow = getAuthWindow();

  if (!senderWindow || !authWindow || senderWindow.id !== authWindow.id) {
    return false;
  }

  if (action === "minimize") {
    authWindow.minimize();
    return true;
  }

  if (action === "close") {
    authWindow.close();
    return true;
  }

  return false;
});

// 应用 ready 后初始化窗口、菜单、托盘及调试快捷键。
app.whenReady().then(() => {
  createAuthWindow();
  const canOpenDevtools = !app.isPackaged;

  refreshShell();
  setupTray(showPrimaryWindow, applyLanguage);

  if (canOpenDevtools) {
    globalShortcut.register("CommandOrControl+Shift+I", () => {
      toggleDevTools();
    });
  }

  app.on("activate", () => {
    showPrimaryWindow();
  });
}).catch((error) => {
  reportMainProcessError("Main Process Startup Failed", error);
});

// 非 macOS 平台在窗口全部关闭后退出应用。
app.on("window-all-closed", () => {
  if (process.platform !== "darwin") {
    app.quit();
  }
});

// 退出前注销全局快捷键，避免残留。
app.on("will-quit", () => {
  globalShortcut.unregisterAll();
});
