import { createRouter, createWebHashHistory } from "vue-router";

import { useAuthStore } from "@/pages/auth/store";

const router = createRouter({
  history: createWebHashHistory(),
  routes: [
    {
      path: "/",
      redirect: "/login",
    },
    // Guest routes (unauthenticated)
    {
      path: "/",
      component: () => import("@/layout/GuestLayout.vue"),
      children: [
        { path: "login", component: () => import("@/pages/auth/pages/LoginPage.vue") },
        {
          path: "register/phone",
          component: () => import("@/pages/auth/pages/RegisterPhonePage.vue"),
        },
        {
          path: "register/email",
          component: () => import("@/pages/auth/pages/RegisterEmailPage.vue"),
        },
        {
          path: "forgot-password",
          component: () => import("@/pages/auth/pages/ForgotPasswordPage.vue"),
        },
      ],
    },
    // App routes (authenticated)
    {
      path: "/app",
      component: () => import("@/layout/AppLayout.vue"),
      children: [
        { path: "", redirect: "/app/home" },
        { path: "home", component: () => import("@/pages/home/HomePage.vue") },
        { path: "profile", component: () => import("@/pages/auth/pages/ProfilePage.vue") },
        { path: "language", component: () => import("@/pages/auth/pages/LanguageSettingPage.vue") },
        {
          path: "change-password",
          component: () => import("@/pages/auth/pages/ChangePasswordPage.vue"),
        },
      ],
    },
  ],
});

// Navigation guard
router.beforeEach(async (to) => {
  const authStore = useAuthStore();

  if (!authStore.initialized) {
    await authStore.initialize();
  }

  const isAuthRoute = to.path.startsWith("/app");
  const isGuestRoute = [
    "/login",
    "/register/phone",
    "/register/email",
    "/forgot-password",
  ].includes(to.path);

  if (isAuthRoute && !authStore.token) {
    return "/login";
  }

  if (isGuestRoute && authStore.token) {
    if (window.electronAPI) {
      void window.electronAPI.ipcInvoke("auth:login-success");
      return false;
    }
    return "/app/home";
  }

  return true;
});

export { router };
