import { defineStore } from "pinia";
import { ref } from "vue";

import { type I18nKey, type I18nLang, i18nResources } from "@/i18n";

export type Lang = I18nLang;
export type DictKey = I18nKey;

const localeKey = "app_locale";

const isLang = (value: unknown): value is Lang => value === "zh-CN" || value === "en-US";

export const useLocaleStore = defineStore("locale", () => {
  const lang = ref<Lang>((localStorage.getItem(localeKey) as Lang) || "zh-CN");

  function setLang(nextLang: Lang) {
    localStorage.setItem(localeKey, nextLang);
    lang.value = nextLang;
  }

  async function initFromElectron() {
    const nextLang = await window.electronAPI?.ipcInvoke<unknown>("app:get-language");
    if (!isLang(nextLang)) return;
    localStorage.setItem(localeKey, nextLang);
    lang.value = nextLang;
  }

  function t(key: DictKey): string {
    return i18nResources[lang.value][key];
  }

  return { lang, setLang, initFromElectron, t };
});
