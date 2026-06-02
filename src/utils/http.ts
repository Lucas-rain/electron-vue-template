import { Modal } from "@arco-design/web-vue";
import Http from "@cloud-ts/http";
import type { AxiosInstance } from "axios";
import localforage from "localforage";

import { useAuthStore } from "@/pages/auth/store";
import { getToken } from "./storage";

// 请求头数据
const WEB_TYPE = 1;
const PLATFORM_TYPE = "dp";
const LOGOUT = 3111;
const AUTH_FAILURE_CODES = ["401", "3031", "3032", "1462", "1403"];

let authFailureInProgress = false;

function logoutAndRedirect() {
  // 避免多个并发失败请求触发重复登出与重复跳转。
  if (authFailureInProgress) {
    return;
  }

  authFailureInProgress = true;

  void (async () => {
    try {
      await useAuthStore().logout();

      // 兼容历史 token 键，确保鉴权失败后不会继续带上旧凭证。
      await localforage.removeItem("IM_TOKEN");
    } finally {
      if (window.location.hash !== "#/login") {
        window.location.hash = "/login";
      }
      authFailureInProgress = false;
    }
  })();
}

export default Http.create({
  servers: {
    BASE: __VITE_API_URL__,
  },
  provideAuth(config) {
    /**
     * 添加系统级请求头，包含平台、语言和设备类型等信息，确保后端能够正确识别请求来源和用户环境
     */
    config.headers = config.headers ?? {};
    config.headers.sys = PLATFORM_TYPE;
    config.headers.deviceType = WEB_TYPE;
    return config;
  },
  requestInterceptors: [
    (instance: AxiosInstance) => {
      instance.interceptors.request.use(async (config) => {
        const token = await getToken();
        config.headers = config.headers ?? {};
        if (token) {
          (config.headers as Record<string, unknown>).token =
            (config.headers as Record<string, unknown>).token ?? token;
        }
        return config;
      });
    },
  ],
  errorMessageHandler(errorMsg, unlock, error: unknown) {
    // 忽略错误提示
    if ((error as { config?: { silent?: boolean } })?.config?.silent) {
      unlock();
      return;
    }
    if ((error as { code?: number })?.code === LOGOUT) {
      unlock();
      logoutAndRedirect();
      return;
    }
    Modal.error({
      title: "Error",
      content: errorMsg,
      onOk: unlock,
    });
  },
  authFailureCodes: AUTH_FAILURE_CODES,
  authFailureHandler() {
    // 清除用户信息并重定向到登录页，确保用户重新认证以获得访问权限
    logoutAndRedirect();
  },
});
