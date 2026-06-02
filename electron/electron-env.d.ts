type PathConfig = {
  electronDistPath: string;
  distPath: string;
  publicPath: string;
  indexHtml: string;
  preload: string;
};

declare global {
  // eslint-disable-next-line no-var
  var pathConfig: PathConfig;
}

export {};
