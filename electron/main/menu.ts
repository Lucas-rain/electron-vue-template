import { app, Menu, type BrowserWindow, type MenuItemConstructorOptions } from "electron";

import { type AppLang, getLanguage, t } from "../i18n";

// 菜单导航入口：通过 hash 路由跳转到渲染进程对应页面。
const navigateTo = (mainWindow: BrowserWindow | null, hashPath: string) => {
  if (!mainWindow || mainWindow.isDestroyed()) {
    return;
  }

  mainWindow.show();
  void mainWindow.webContents.executeJavaScript(`window.location.hash = '${hashPath}'`);
};

// 根据当前语言与运行环境重建应用菜单。
export const refreshAppMenu = (
  mainWindow: BrowserWindow | null,
  canOpenDevtools: boolean,
  onSetLanguage: (lang: AppLang) => void,
) => {
  const canNavigateInApp = !!mainWindow && !mainWindow.isDestroyed();
  const viewMenus: MenuItemConstructorOptions[] = [{ label: t("menu.reload"), role: "reload" }];

  if (canOpenDevtools) {
    viewMenus.push({ label: t("menu.toggleDevtools"), role: "toggleDevTools" });
  }

  const template: MenuItemConstructorOptions[] = [
    {
      label: t("menu.app"),
      submenu: [
        {
          label: t("menu.home"),
          enabled: canNavigateInApp,
          click: () => navigateTo(mainWindow, "/app/home"),
        },
        {
          label: t("menu.profile"),
          enabled: canNavigateInApp,
          click: () => navigateTo(mainWindow, "/app/profile"),
        },
        {
          label: t("menu.language"),
          enabled: canNavigateInApp,
          click: () => navigateTo(mainWindow, "/app/language"),
        },
        {
          label: t("menu.language"),
          submenu: [
            {
              label: t("menu.languageZh"),
              type: "radio",
              checked: getLanguage() === "zh-CN",
              click: () => onSetLanguage("zh-CN"),
            },
            {
              label: t("menu.languageEn"),
              type: "radio",
              checked: getLanguage() === "en-US",
              click: () => onSetLanguage("en-US"),
            },
          ],
        },
        {
          label: t("menu.changePassword"),
          enabled: canNavigateInApp,
          click: () => navigateTo(mainWindow, "/app/change-password"),
        },
        { type: "separator" },
        { label: t("menu.quit"), click: () => app.quit() },
      ],
    },
    {
      label: t("menu.view"),
      submenu: viewMenus,
    },
  ];

  Menu.setApplicationMenu(Menu.buildFromTemplate(template));
};
