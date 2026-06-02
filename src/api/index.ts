import http from "@/utils/http";
import user from "./user";

const apis = {
  ...user,
};

export type ApisType = typeof apis;
export type ApisKeyType = keyof ApisType;

const baseService = http.createService<ApisType>({
  api: apis,
  domain: "BASE",
});

export { baseService };

export default {
  ...baseService,
};
