import "@arco-design/web-vue/dist/arco.css";
import "./styles/index.css";
import "./i18n";

import { createApp } from "vue";
import ArcoVue from "@arco-design/web-vue";
import ArcoVueIcon from "@arco-design/web-vue/es/icon";
import { createPinia } from "pinia";

import App from "./App.vue";
import { router } from "./routes";
import { useLocaleStore } from "./store/locale";

const bootstrap = async () => {
  const app = createApp(App);
  const pinia = createPinia();

  app.use(pinia);
  app.use(router);
  app.use(ArcoVue);
  app.use(ArcoVueIcon);

  app.mount("#app");

  const localeStore = useLocaleStore();
  await localeStore.initFromElectron();

  window.electronAPI?.onLanguageChanged((lang) => {
    localeStore.setLang(lang);
  });

  window.electronAPI?.onRendererCrash((payload) => {
    showRendererRecoveryPrompt(
      "Renderer Process Crashed",
      `Reason: ${payload.reason} (exit code: ${payload.exitCode}). Reload to recover.`,
    );
  });

  window.electronAPI?.onRendererUnresponsive(() => {
    showRendererRecoveryPrompt(
      "Renderer Not Responding",
      "The page is not responding. Reload now to recover.",
    );
  });
};

let rendererRecoveryPromptVisible = false;

function showRendererRecoveryPrompt(title: string, content: string) {
  if (rendererRecoveryPromptVisible) return;
  rendererRecoveryPromptVisible = true;
  if (window.confirm(`${title}\n\n${content}\n\nReload now?`)) {
    window.location.reload();
  } else {
    rendererRecoveryPromptVisible = false;
  }
}

void bootstrap();
