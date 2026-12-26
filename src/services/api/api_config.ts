import axios, { AxiosInstance, AxiosResponse } from "axios";
import { getSession, signOut } from "next-auth/react";

import { NotiBase } from "@/lib/components/shared/NotiBase";

import { reportClientError } from "@/lib/errors/report";

declare module "axios" {
  interface AxiosRequestConfig {
    /** Không hiện toast "thành công" (vd: gửi tin trong chat). Lỗi vẫn hiện bình thường. */
    silent?: boolean;
  }
}

const FORCE_CHANGE_PASSWORD_KEY = "cchouse-force-change-password";

export const axiosClient: AxiosInstance = axios.create({
  baseURL: "/api/proxy",
  headers: {
    "Content-Type": "application/json",
  },
});

axiosClient.interceptors.request.use(
  (config) => config,
  (error) => {
    console.log("error in request", error);
    return Promise.reject(error.message);
  },
);

// Bumped when a lookup (branch, role, user, address...) is saved, so the cached lookups reload.
export const LOOKUPS_STALE_KEY = "context-lookups-stale-at";
const LOOKUP_ROUTE = /^\/?(Branch|Role|PropType|Structure|Province|District|Ward|Street|UserAdmin|Utils)\b/i;

axiosClient.interceptors.response.use(
  (response: AxiosResponse<any>) => {
    const url = response.config.url ?? "";
    if (response.config.method !== "get" && LOOKUP_ROUTE.test(url) && !/upload|video/i.test(url)) {
      try {
        window.sessionStorage.setItem(LOOKUPS_STALE_KEY, String(Date.now()));
      } catch {
        // Storage blocked: lookups then refresh after the TTL.
      }
    }
    if (
      response.status === 200 &&
      response?.data?.message &&
      response.config.method !== "get" &&
      !response.config.silent &&
      // Không báo "thành công" cho upload ảnh/video (URL có thể viết hoa: Images/Upload, Utils/Video).
      !/upload|video/i.test(response.config.url ?? "")
    ) {
      NotiBase("success", response?.data?.message);
    }
    return response.data;
  },
  async (error) => {
    reportClientError({
      kind: "api",
      message: `${String(error?.config?.method ?? "GET").toUpperCase()} ${error?.response?.status ?? "network"}: Yêu cầu API thất bại`,
      source: error?.config?.url,
      status: error?.response?.status ?? 0,
    });
    const message = error?.response?.data?.message ?? error?.message ?? "";
    if ((error?.config as any)?.suppressErrorNotification) {
      return Promise.reject(error);
    }
    const isPermissionError = message.includes("Không có quyền thực hiện");

    if (isPermissionError) {
      const session = await getSession();
      const shouldForcePasswordChange = Boolean(
        session?.user?.MustChangePassword,
      );

      if (shouldForcePasswordChange) {
        sessionStorage.setItem(FORCE_CHANGE_PASSWORD_KEY, "1");
        if (typeof window !== "undefined") {
          const currentPath = window.location.pathname;
          if (!currentPath.startsWith("/login")) {
            window.location.href = "/login";
          }
        }
        return Promise.reject(error.response);
      }
    }

    if (error?.request?.status === 401) {
      NotiBase("error", "Hết hạn đăng nhập, vui lòng đăng nhập lại!");
      signOut();
    } else {
      const connectionError = error?.response?.status === 502 && message === "Không thể kết nối tới máy chủ";
      NotiBase("error", message, undefined, undefined, connectionError ? "api-connection-error" : undefined);
    }
    return Promise.reject(error.response ?? error);
  },
);
