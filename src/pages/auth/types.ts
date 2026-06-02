export type RegisterBy = "phone" | "email";

export interface AuthUser {
  userID: string;
  nickname: string;
  phone?: string;
  email?: string;
  password: string;
  locale: "zh-CN" | "en-US";
}

export interface LoginResult {
  token: string;
  user: AuthUser;
}
