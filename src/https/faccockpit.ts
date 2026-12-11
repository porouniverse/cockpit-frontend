import axios, {
  AxiosInstance,
  AxiosRequestConfig,
  AxiosResponse,
  AxiosError,
} from "axios";
import { ElMessage } from "element-plus";
import { faccockpit_BASE_URL } from "@/config";
import { notifyUnauthorized } from "./unauthorized";

const service: AxiosInstance = axios.create({
  baseURL: faccockpit_BASE_URL,
  timeout: 10000,
  headers: {
    "Content-Type": "application/json",
    "x-requested-with": "XMLHttpRequest",
  },
});

// 请求拦截：统一携带 token
service.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.token = token;
      // config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    console.error("[faccockpit request error]", error);
    return Promise.reject(error);
  },
);

// 响应拦截：业务 code、HTTP 状态码、错误提示
// 如果这个服务的返回结构和 serviceOne 不同（不是 code === 200），
// 只改这里，不用动别的文件
service.interceptors.response.use(
  (response: AxiosResponse) => {
    const res = response.data;

    // 非标准 JSON（文件流等）直接返回
    if (res instanceof Blob || res instanceof ArrayBuffer) {
      return res;
    }

    // 该服务以 code === 0 表示成功，失败文案字段是 message
    if (res.code !== 0) {
      const message = res.message || "请求失败";
      ElMessage.error(message);

      // 后端业务码 40101 会以 HTTP 401 返回，这里只是兜底：把 401/40101 都交给统一出口
      if (res.code === 401 || res.code === 40101) {
        notifyUnauthorized();
      }
      return Promise.reject(new Error(message));
    }

    return res;
  },
  (error: AxiosError) => {
    console.error("[faccockpit response error]", error);

    const status = error.response?.status;
    const data = error.response?.data as
      | { code?: number; message?: string }
      | undefined;
    const isLogin = (error.config?.url || "").includes("/v1/auth/login");

    // 业务错误（4xx 带 message）优先使用服务端文案，如「账号或密码错误」
    let message = data?.message || "";

    if (!message) {
      switch (status) {
        case 403:
          message = "没有权限访问";
          break;
        case 404:
          message = "请求的资源不存在";
          break;
        case 500:
          message = "服务器内部错误";
          break;
        case 502:
          message = "网关错误";
          break;
        case 503:
          message = "服务不可用";
          break;
        default:
          message = error.message.includes("timeout")
            ? "请求超时，请检查网络"
            : "网络异常，请稍后重试";
      }
    }

    // 登录接口自身的 401 是账号密码错误，不能清登录态、不能跳登录页
    if (status === 401 && !isLogin) {
      notifyUnauthorized();
    }

    ElMessage.error(message);
    return Promise.reject(error);
  },
);

// https1.get(url, params, config) / https1.post(url, data, config) ...
const faccockpit = {
  get<T = any>(
    url: string,
    params?: Record<string, any>,
    config?: AxiosRequestConfig,
  ): Promise<T> {
    return service.get<T, T>(url, { ...config, params });
  },
  post<T = any>(
    url: string,
    data?: any,
    config?: AxiosRequestConfig,
  ): Promise<T> {
    return service.post<T, T>(url, data, config);
  },
  put<T = any>(
    url: string,
    data?: any,
    config?: AxiosRequestConfig,
  ): Promise<T> {
    return service.put<T, T>(url, data, config);
  },
  delete<T = any>(url: string, config?: AxiosRequestConfig): Promise<T> {
    return service.delete<T, T>(url, config);
  },
};

/* ─────────────────────────── 文件下载 ───────────────────────────
 * 上面的响应拦截器只回传 data，拿不到 Content-Disposition，所以下载单独走一个
 * 同源实例：请求头、token 与主实例保持一致，返回值是 Blob + 服务端文件名。
 * 业务 JSON 错误（含 200 返回 JSON 的兜底）会解析出 message 并弹出提示。
 */
const downloadService: AxiosInstance = axios.create({
  baseURL: faccockpit_BASE_URL,
  timeout: 60000,
  headers: {
    "Content-Type": "application/json",
    "x-requested-with": "XMLHttpRequest",
  },
});

downloadService.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) config.headers.token = token;
    return config;
  },
  (error) => Promise.reject(error),
);

export interface DownloadResult {
  blob: Blob;
  filename: string;
}

// 优先解析 RFC 5987 的 filename*=UTF-8''，其次退回普通 filename
const parseFilename = (contentDisposition: string): string => {
  if (!contentDisposition) return "";
  const utf8 = /filename\*=UTF-8''([^;]+)/i.exec(contentDisposition);
  if (utf8 && utf8[1]) {
    try {
      return decodeURIComponent(utf8[1]);
    } catch (e) {
      return utf8[1];
    }
  }
  const plain = /filename="?([^";]+)"?/i.exec(contentDisposition);
  return plain && plain[1] ? plain[1] : "";
};

// Blob 里若是统一响应体（失败场景），取出 message
const readBlobMessage = async (blob: Blob): Promise<string> => {
  try {
    const json = JSON.parse(await blob.text());
    return json && json.message ? String(json.message) : "";
  } catch (e) {
    return "";
  }
};

export async function downloadFile(
  method: "get" | "post",
  url: string,
  data?: any,
  fallbackName = "download.xlsx",
): Promise<DownloadResult> {
  try {
    const res = await downloadService.request<Blob>({
      url,
      method,
      data,
      responseType: "blob",
    });
    const blob = res.data;

    // 参数非法等场景可能以 JSON 返回，不能当成文件写盘
    if (blob.type && blob.type.indexOf("application/json") !== -1) {
      const message = (await readBlobMessage(blob)) || "下载失败";
      ElMessage.error(message);
      throw new Error(message);
    }

    const cd = String(res.headers["content-disposition"] || "");
    return { blob, filename: parseFilename(cd) || fallbackName };
  } catch (error: any) {
    // HTTP 4xx/5xx：错误体同样是 Blob
    if (error && error.response && error.response.data instanceof Blob) {
      const message = await readBlobMessage(error.response.data);
      ElMessage.error(message || "下载失败，请稍后重试");
    }
    throw error;
  }
}

export default faccockpit;
