import type { AuthUser, LoginResult, RegisterBy } from "./types";
import {
  mockChangePassword,
  mockForgotPassword,
  mockLoginByCode,
  mockLoginByPassword,
  mockRegister,
  mockUpdateProfile,
} from "./mock";

// TODO: Replace mock implementation with real API calls.
export function loginByPassword(account: string, password: string): Promise<LoginResult> {
  return mockLoginByPassword(account, password);
}

// TODO: Replace mock implementation with real API calls.
export function loginByCode(account: string, code: string): Promise<LoginResult> {
  return mockLoginByCode(account, code);
}

// TODO: Replace mock implementation with real API calls.
export function registerAccount(
  by: RegisterBy,
  account: string,
  password: string,
): Promise<AuthUser> {
  return mockRegister(by, account, password);
}

// TODO: Replace mock implementation with real API calls.
export function updateProfile(userID: string, nickname: string): Promise<AuthUser> {
  return mockUpdateProfile(userID, nickname);
}

// TODO: Replace mock implementation with real API calls.
export function changePassword(
  userID: string,
  oldPassword: string,
  newPassword: string,
): Promise<boolean> {
  return mockChangePassword(userID, oldPassword, newPassword);
}

// TODO: Replace mock implementation with real API calls.
export function forgotPassword(
  account: string,
  code: string,
  newPassword: string,
): Promise<boolean> {
  return mockForgotPassword(account, code, newPassword);
}
