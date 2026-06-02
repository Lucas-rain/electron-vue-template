import { BrowserWindow, shell } from "electron";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

let mainWindow: BrowserWindow | null = null;
let authWindow: BrowserWindow | null = null;

const isDev = !!process.env.VITE_DEV_SERVER_URL;
const canOpenDevtools = !process.env.NODE_ENV || process.env.NODE_ENV !== "production";

const crashRecoveryWindowMs = 60_000;
const maxCrashRecoveries = 3;
let crashCount = 0;
let crashWindowStart = 0;

const canRecoverFromCrash = () => {
  const now = Date.now();
  if (!crashWindowStart || now - crashWindowStart > crashRecoveryWindowMs) {
    crashWindowStart = now;
    crashCount = 0;
  }

  if (crashCount >= maxCrashRecoveries) {
    return false;
  }

  crashCount += 1;
  return true;
};

const resolveRendererUrl = (hashPath: string) => {
  const normalizedHashPath = hashPath.startsWith("/") ? hashPath : `/${hashPath}`;

  if (process.env.VITE_DEV_SERVER_URL) {
    return `${process.env.VITE_DEV_SERVER_URL.replace(/\/$/, "")}#${normalizedHashPath}`;
  }

  return `${pathToFileURL(global.pathConfig.indexHtml).toString()}#${normalizedHashPath}`;
};

const bindRendererStabilityHandlers = (window: BrowserWindow) => {
  const safeSendToRenderer = (channel: string, payload?: unknown) => {
    if (window.isDestroyed() || window.webContents.isDestroyed()) {
      return;
    }

    try {
      window.webContents.send(channel, payload);
    } catch (error) {
      // 渲染进程崩溃后发送 IPC 可能抛错，这里吞掉避免影响主进程存活。
      console.error("[main] failed to send renderer event", channel, error);
    }
  };

  window.webContents.on("render-process-gone", (_event, details) => {
    console.error("[main] renderer process gone", details);

    if (window.isDestroyed()) {
      return;
    }

    if (canRecoverFromCrash()) {
      window.webContents.reloadIgnoringCache();
      return;
    }

    safeSendToRenderer("app:renderer-crash", {
      reason: details.reason,
      exitCode: details.exitCode,
    });
  });

  window.webContents.on("unresponsive", () => {
    console.error("[main] renderer became unresponsive");
    safeSendToRenderer("app:renderer-unresponsive");
  });
};

// 按顺序解析主窗口图标路径，兼容多种图标资源命名。
const resolveWindowIcon = () => {
  const candidates = [
    join(global.pathConfig.publicPath, "icons", "app.png"),
    join(global.pathConfig.publicPath, "icons", "tray.png"),
    join(global.pathConfig.publicPath, "favicon.ico"),
  ];

  return candidates.find((path) => existsSync(path));
};

const loadRendererRoute = (window: BrowserWindow, hashPath: string) => {
  void window.loadURL(resolveRendererUrl(hashPath));
};

const bindReadyToShow = (window: BrowserWindow, onShown?: () => void) => {
  window.once("ready-to-show", () => {
    if (window.isDestroyed()) {
      return;
    }

    window.show();
    window.focus();
    onShown?.();
  });
};

const closeWindow = (window: BrowserWindow | null) => {
  if (!window || window.isDestroyed()) {
    return;
  }

  window.close();
};

export function createAuthWindow() {
  if (authWindow && !authWindow.isDestroyed()) {
    authWindow.show();
    authWindow.focus();
    return authWindow;
  }

  const iconPath = resolveWindowIcon();
  authWindow = new BrowserWindow({
    title: "Login",
    width: 440,
    height: 680,
    center: true,
    useContentSize: true,// 窗口尺寸定义为内容尺寸，避免因窗口边框导致的布局问题。
    show: false,// 等首屏内容准备完成后再显示窗口，避免先看到空白壳层。
    frame: false,// 无边框窗口，完全自定义标题栏和窗口控制按钮。
    autoHideMenuBar: true,// 自动隐藏菜单栏，按 Alt 键显示，提供更简洁的界面。
    backgroundColor: "#f3f5fb",
    resizable: false,
    minimizable: false,//auth 窗口不允许最小化，保持用户专注于登录流程。
    maximizable: false,//auth 窗口不允许最大化，保持固定尺寸以适配登录界面设计。
    fullscreenable: false,//auth 窗口不允许全屏，保持登录界面简洁专注。
    alwaysOnTop: true,//auth 窗口保持在其他窗口之上，确保用户能及时看到登录界面。
    skipTaskbar: false,//true auth 窗口不显示在任务栏，减少干扰，保持登录界面专注。
    roundedCorners: true,//启用圆角，提供更现代的视觉效果，适合登录界面。
    webPreferences: {
      preload: global.pathConfig.preload,
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false,
      devTools: canOpenDevtools,
    },
    icon: iconPath,
  });

  bindRendererStabilityHandlers(authWindow);
  bindReadyToShow(authWindow, () => {
    closeWindow(mainWindow);
  });
  loadRendererRoute(authWindow, "/login");

  authWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith("https:") || url.startsWith("http:")) {
      shell.openExternal(url);
    }
    return { action: "deny" };
  });

  authWindow.webContents.on("did-finish-load", () => {
    if (isDev && canOpenDevtools) {
      authWindow?.webContents.openDevTools({ mode: "detach" });
    }
  });

  authWindow.on("closed", () => {
    authWindow = null;
  });

  return authWindow;
};

// 创建主窗口并完成页面加载、外链拦截、调试工具初始化。
export function createMainWindow() {
  if (mainWindow && !mainWindow.isDestroyed()) {
    mainWindow.show();
    mainWindow.focus();
    return mainWindow;
  }

  const iconPath = resolveWindowIcon();
  mainWindow = new BrowserWindow({
    title: "New Electron Base",
    width: 1240,
    height: 820,
    minWidth: 1024,
    minHeight: 700,
    show: false, // 等首屏内容准备完成后再显示窗口，避免先看到空白壳层。
    transparent: false, // 透明窗口可能会导致性能问题，除非你确实需要，否则建议保持默认的 false。
    maximizable: true, // 允许最大化窗口。
    autoHideMenuBar: true, // 自动隐藏菜单栏，按 Alt 键显示，提供更简洁的界面。
    resizable: true,
    webPreferences: {
      preload: global.pathConfig.preload,
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false,
      devTools: canOpenDevtools,
    },
    icon: iconPath,
  });

  bindRendererStabilityHandlers(mainWindow);
  bindReadyToShow(mainWindow, () => {
    closeWindow(authWindow);
  });
  loadRendererRoute(mainWindow, "/app/home");

  // 禁止应用内新窗口，仅允许 http/https 链接交给系统浏览器打开。
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith("https:") || url.startsWith("http:")) {
      shell.openExternal(url);
    }
    return { action: "deny" };
  });

  mainWindow.webContents.on("did-finish-load", () => {
    if (isDev && canOpenDevtools) {
      mainWindow?.webContents.openDevTools({ mode: "detach" });
    }
  });

  mainWindow.on("closed", () => {
    mainWindow = null;
  });

  return mainWindow;
}

export function getAuthWindow() {
  return authWindow;
}

// 获取当前主窗口实例，供其他模块使用。
export function getMainWindow() {
  return mainWindow;
}

// 在开发阶段切换 DevTools 显隐。
export function toggleDevTools() {
  const activeWindow = BrowserWindow.getFocusedWindow() ?? mainWindow ?? authWindow;
  if (!activeWindow) return;

  if (activeWindow.webContents.isDevToolsOpened()) {
    activeWindow.webContents.closeDevTools();
  } else {
    activeWindow.webContents.openDevTools({ mode: "detach" });
  }
}
