import axios, {
  AxiosInstance,
  AxiosRequestConfig,
  AxiosResponse,
  AxiosError,
} from "axios";
import { ElMessage } from "element-plus";
import { faccockpit_BASE_URL } from "@/config";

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
      config.headers.Authorization = `Bearer ${token}`;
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

    if (res.code && res.code !== 200) {
      ElMessage.error(res.msg || "请求失败");

      if (res.code === 401) {
        localStorage.removeItem("vuems_name");
        window.location.href = "/#/login";
      }
      return Promise.reject(new Error(res.msg || "Error"));
    }

    return res;
  },
  (error: AxiosError) => {
    console.error("[faccockpit response error]", error);

    const status = error.response?.status;
    let message = "网络异常，请稍后重试";

    switch (status) {
      case 401:
        message = "登录已过期，请重新登录";
        localStorage.removeItem("vuems_name");
        window.location.href = "/#/login";
        break;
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
        if (error.message.includes("timeout")) {
          message = "请求超时，请检查网络";
        }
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

export default faccockpit;
