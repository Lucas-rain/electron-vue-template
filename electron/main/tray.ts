import { Menu, Tray, app, nativeImage } from "electron";
import { existsSync } from "node:fs";
import { join } from "node:path";

import { type AppLang, getLanguage, t } from "../i18n";

let appTray: Tray | null = null;

// 解析托盘图标并校验可加载性，避免无效图片导致 Tray 初始化抛错。
const resolveTrayIcon = () => {
  const candidates = [
    join(global.pathConfig.publicPath, "icons", "tray.png"),
    join(global.pathConfig.publicPath, "icons", "app.png"),
    join(global.pathConfig.publicPath, "favicon.ico"),
  ];

  for (const path of candidates) {
    if (!existsSync(path)) {
      continue;
    }

    const image = nativeImage.createFromPath(path);
    if (!image.isEmpty()) {
      return image;
    }

    console.warn("[main] tray icon is not loadable:", path);
  }

  return null;
};

// 初始化系统托盘并绑定双击恢复窗口行为。
export const setupTray = (showWindow: () => void, onSetLanguage: (lang: AppLang) => void) => {
  const icon = resolveTrayIcon();
  if (!icon) {
    console.warn("[main] tray setup skipped because no valid icon was found.");
    return;
  }

  try {
    appTray = new Tray(icon);
    appTray.setToolTip("New Electron Base");
    refreshTray(showWindow, onSetLanguage);
    appTray.on("double-click", () => showWindow());
  } catch (error) {
    appTray = null;
    console.error("[main] tray setup failed:", error);
  }
};

// 重建托盘菜单，确保语言文案和勾选状态实时同步。
export const refreshTray = (showWindow: () => void, onSetLanguage: (lang: AppLang) => void) => {
  if (!appTray) {
    return;
  }

  const menu = Menu.buildFromTemplate([
    {
      label: t("tray.show"),
      click: () => showWindow(),
    },
    {
      label: t("tray.language"),
      submenu: [
        {
          label: t("tray.languageZh"),
          type: "radio",
          checked: getLanguage() === "zh-CN",
          click: () => onSetLanguage("zh-CN"),
        },
        {
          label: t("tray.languageEn"),
          type: "radio",
          checked: getLanguage() === "en-US",
          click: () => onSetLanguage("en-US"),
        },
      ],
    },
    {
      label: t("tray.quit"),
      click: () => app.quit(),
    },
  ]);

  appTray.setContextMenu(menu);
};
