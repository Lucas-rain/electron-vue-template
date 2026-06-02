import type { AuthUser, LoginResult, RegisterBy } from "./types";

const MOCK_CODE = "123456";

const users: AuthUser[] = [
  {
    userID: "u10001",
    nickname: "Mock Admin",
    phone: "123456",
    email: "admin@example.com",
    password: "123456",
    locale: "zh-CN",
  },
];

const sleep = (ms = 200) => new Promise((resolve) => setTimeout(resolve, ms));

export async function mockLoginByPassword(account: string, password: string): Promise<LoginResult> {
  await sleep();
  const user = users.find((u) => u.phone === account || u.email === account);
  if (!user || user.password !== password) {
    throw new Error("Invalid account or password");
  }
  return { token: `mock-token-${user.userID}`, user };
}

export async function mockLoginByCode(account: string, code: string): Promise<LoginResult> {
  await sleep();
  if (code !== MOCK_CODE) {
    throw new Error("Invalid code");
  }
  const user = users.find((u) => u.phone === account || u.email === account) || users[0];
  return { token: `mock-token-${user.userID}`, user };
}

export async function mockRegister(by: RegisterBy, account: string, password: string) {
  await sleep();
  const exists = users.some((u) => u.phone === account || u.email === account);
  if (exists) {
    throw new Error("Account already exists");
  }
  const next: AuthUser = {
    userID: `u${Date.now()}`,
    nickname: `User-${account.slice(-4)}`,
    password,
    locale: "zh-CN",
    ...(by === "phone" ? { phone: account } : { email: account }),
  };
  users.push(next);
  return next;
}

export async function mockUpdateProfile(userID: string, nickname: string) {
  await sleep();
  const user = users.find((u) => u.userID === userID);
  if (!user) throw new Error("User not found");
  user.nickname = nickname;
  return user;
}

export async function mockChangePassword(userID: string, oldPassword: string, newPassword: string) {
  await sleep();
  const user = users.find((u) => u.userID === userID);
  if (!user || user.password !== oldPassword) {
    throw new Error("Old password is invalid");
  }
  user.password = newPassword;
  return true;
}

export async function mockForgotPassword(account: string, code: string, newPassword: string) {
  await sleep();
  if (code !== MOCK_CODE) {
    throw new Error("Invalid code");
  }
  const user = users.find((u) => u.phone === account || u.email === account);
  if (!user) {
    throw new Error("Account not found");
  }
  user.password = newPassword;
  return true;
}

export function getMockCode() {
  return MOCK_CODE;
}
