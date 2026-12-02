import axios, { AxiosInstance, AxiosRequestConfig } from "axios";
import { BASE_URL } from "@/config";

// 请求基础配置
const service: AxiosInstance = axios.create({
  baseURL: BASE_URL,
  timeout: 10000,
  headers: {
    "Content-Type": "application/json",
    token: "f06fce16-d7b0-49b4-88c8-f9d6cc79079d",
    vcheck: "true",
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
  (error) => Promise.reject(error),
);

// 响应拦截：直接返回后端数据；如需校验 code 可在此处理
service.interceptors.response.use(
  (response) => response.data,
  (error) => Promise.reject(error),
);

// 封装后的 https 对象：支持 https.get(url, params, config) / https.post(url, data, config)
const https = {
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

export default https;
