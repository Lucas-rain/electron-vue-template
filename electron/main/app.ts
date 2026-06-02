import { app } from "electron";
import { join } from "node:path";

// 保证应用仅启动一个主实例；重复启动时退出当前进程。
export function setSingleInstance() {
  if (!app.requestSingleInstanceLock()) {
    app.quit();
    process.exit(0);
  }
}

// 统一初始化主进程路径配置，供窗口、托盘等模块读取静态资源。
export function setGlobalPaths() {
  const electronDistPath = join(__dirname, "../");
  const distPath = join(electronDistPath, "../dist");
  // 打包态读取 dist，开发态读取 public。
  const publicPath = app.isPackaged ? distPath : join(electronDistPath, "../public");

  global.pathConfig = {
    electronDistPath,
    distPath,
    publicPath,
    indexHtml: join(distPath, "index.html"),
    preload: join(__dirname, "../preload/index.js"),
  };
}
