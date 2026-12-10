import axios, {
  AxiosInstance,
  AxiosRequestConfig,
  AxiosResponse,
  AxiosError,
} from "axios";
import { ElMessage } from "element-plus";
import { serviceOne_BASE_URL } from "@/config";

const service: AxiosInstance = axios.create({
  baseURL: serviceOne_BASE_URL,
  timeout: 10000,
  headers: {
    "Content-Type": "application/json",
    // token: "f06fce16-d7b0-49b4-88c8-f9d6cc79079d",
    vcheck: "true",
    "x-requested-with": "XMLHttpRequest",
  },
});

// 请求拦截：统一携带 token
service.interceptors.request.use(
  (config) => {
    const info = JSON.parse(localStorage.getItem("user-info") || "null");
    const upstreamToken = info?.upstream?.token;
    if (upstreamToken) {
      // 后端约定使用自定义 token header（同 init 中注释写法）
      config.headers.token = upstreamToken;
      // 同时保留标准 Authorization，兼容网关/其他中间层
      // config.headers.Authorization = `Bearer ${obj.upstream.token}`;
    }
    return config;
  },
  (error) => {
    console.error("[service-one request error]", error);
    return Promise.reject(error);
  },
);

// 响应拦截：业务 code、HTTP 状态码、错误提示
service.interceptors.response.use(
  (response: AxiosResponse) => {
    console.log("response  ----->  ", response);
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
    console.error("[service-one response error]", error);

    const status = error.response?.status;
    let message = "网络异常，请稍后重试";

    switch (status) {
      case 401:
        message = "登录已过期，请重新登录";
        localStorage.removeItem("vuems_name");
        // window.location.href = "/#/login";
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

// https.get(url, params, config) / https.post(url, data, config) ...
const serviceOne = {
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

export default serviceOne;
