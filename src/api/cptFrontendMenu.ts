/**
 * 后端 cockpit（CptFrontendMenu）接口封装
 *
 * 契约要点（对照后端 CptFrontendMenuController）：
 * - 统一响应体 { code: 0, message: "ok", data }；faccockpit 的拦截器只回传整个信封，
 *   所以这里每个方法都统一解包出 data，页面拿到的直接是业务对象。
 * - 业务失败由拦截器弹出提示并 reject，页面只需处理「成功后要做什么」。
 * - 删除是软删除、幂等；更新是全量覆盖 + version 乐观锁。
 * - 导入/导出/模板返回文件流，走 https/faccockpit 里的 downloadFile。
 */
import faccockpit, { downloadFile } from "@/https/faccockpit";
import { saveBlob } from "@/utils/download";

const API = "/v1/admin/cptFrontendMenu";

/** 统一响应体 */
export interface ApiEnvelope<T> {
  code: number;
  message: string;
  data: T;
}

/** 分页结果（PageResult） */
export interface PageResult<T> {
  list: T[];
  page: number;
  size: number;
  total: number;
  pages: number;
}

/** 全量查询结果（PageAllResult） */
export interface PageAllResult<T> {
  list: T[];
  totalRecords: number;
  totalPages: number;
  distinctCount: number;
}

/** 批量操作单条结果 */
export interface BatchItemResult<T> {
  index: number;
  success: boolean;
  data: T | null;
  error: string | null;
}

/** 批量操作汇总结果 */
export interface BatchResult<T> {
  total: number;
  successCount: number;
  failureCount: number;
  partial: boolean;
  items: BatchItemResult<T>[];
}

/** 导入失败明细 */
export interface ImportRowResult {
  rowNum: number;
  bizKey: string | null;
  status: string;
  message: string;
}

/** 导入汇总结果 */
export interface ImportResult {
  total: number;
  successCount: number;
  failureCount: number;
  skippedCount: number;
  partial: boolean;
  failuresTruncated: boolean;
  failures: ImportRowResult[];
}

/** 指定列去重候选值 */
export interface DistinctColumnResult {
  column: string;
  values: string[];
  truncated: boolean;
  limit: number;
}

/** cpt_frontend_menu 视图（含审计字段） */
export interface CptFrontendMenuVO {
  id: number;
  menuCode: string;
  menuParentCode: string | null;
  menuName: string;
  menuType: string;
  routePath: string;
  routeName: string;
  componentPath: string | null;
  icon: string | null;
  permissionCode: string | null;
  isHide: number;
  keepAlive: number;
  sortOrder: number;
  remark: string | null;
  version: number;
  createdAt: string;
  createdBy: string;
  createdByName: string;
  updatedAt: string;
  updatedBy: string;
  updatedByName: string;
}

/**
 * 查询条件（page / count / pageAll / export 共用）
 * 所有列均为等值筛选，空串/null 视为不筛选。
 */
export interface CptFrontendMenuQuery {
  id?: number | null;
  menuCode?: string | null;
  menuParentCode?: string | null;
  menuName?: string | null;
  menuType?: string | null;
  routePath?: string | null;
  routeName?: string | null;
  componentPath?: string | null;
  icon?: string | null;
  permissionCode?: string | null;
  isHide?: number | null;
  keepAlive?: number | null;
  sortOrder?: number | null;
  remark?: string | null;
  createdAtMin?: string | null;
  createdAtMax?: string | null;
  updatedAtMin?: string | null;
  updatedAtMax?: string | null;
  pageNum?: number;
  pageSize?: number;
  orderBy?: string[];
}

/** 新增载荷（id / version / 审计字段不接受客户端传入） */
export interface CptFrontendMenuCreatePayload {
  menuCode: string;
  menuParentCode: string | null;
  menuName: string;
  menuType: string;
  routePath: string;
  routeName: string;
  componentPath: string | null;
  icon: string | null;
  permissionCode: string | null;
  isHide: number;
  keepAlive: number;
  sortOrder: number;
  remark: string | null;
}

/** 更新载荷（全量覆盖，必须回传 version） */
export interface CptFrontendMenuUpdatePayload extends CptFrontendMenuCreatePayload {
  id: number;
  version: number;
}

/** 新增单条 */
export const createMenu = async (
  payload: CptFrontendMenuCreatePayload,
): Promise<CptFrontendMenuVO> => {
  const res = await faccockpit.post<ApiEnvelope<CptFrontendMenuVO>>(
    `${API}/create`,
    payload,
  );
  return res.data;
};

/** 更新单条（全量覆盖 + 乐观锁） */
export const updateMenu = async (
  payload: CptFrontendMenuUpdatePayload,
): Promise<CptFrontendMenuVO> => {
  const res = await faccockpit.post<ApiEnvelope<CptFrontendMenuVO>>(
    `${API}/update`,
    payload,
  );
  return res.data;
};

/** 删除单条（软删除，幂等） */
export const deleteMenu = async (id: number): Promise<void> => {
  await faccockpit.post<ApiEnvelope<null>>(`${API}/delete`, { id });
};

/** 批量删除（最多 100 条，逐条软删除） */
export const batchDeleteMenus = async (
  ids: number[],
): Promise<BatchResult<CptFrontendMenuVO>> => {
  const res = await faccockpit.post<ApiEnvelope<BatchResult<CptFrontendMenuVO>>>(
    `${API}/batchDelete`,
    { ids },
  );
  return res.data;
};

/** 按主键查询（编辑前取最新的 version） */
export const getMenu = async (id: number): Promise<CptFrontendMenuVO> => {
  const res = await faccockpit.get<ApiEnvelope<CptFrontendMenuVO>>(
    `${API}/get`,
    { id },
  );
  return res.data;
};

/** 条件分页查询 */
export const pageMenus = async (
  query: CptFrontendMenuQuery,
): Promise<PageResult<CptFrontendMenuVO>> => {
  const res = await faccockpit.post<
    ApiEnvelope<PageResult<CptFrontendMenuVO>>
  >(`${API}/page`, query);
  return res.data;
};

/** 条件计数（与分页共用筛选模型） */
export const countMenus = async (
  query: CptFrontendMenuQuery,
): Promise<number> => {
  const res = await faccockpit.post<ApiEnvelope<number>>(`${API}/count`, query);
  return res.data;
};

/** 全量查询（分块 500 拼装，用于建树） */
export const pageAllMenus = async (
  query: CptFrontendMenuQuery = {},
): Promise<PageAllResult<CptFrontendMenuVO>> => {
  const res = await faccockpit.post<
    ApiEnvelope<PageAllResult<CptFrontendMenuVO>>
  >(`${API}/pageAll`, query);
  return res.data;
};

/** 指定列去重候选值（白名单列，最多 200 个） */
export const distinctColumnValues = async (
  columnName: string,
  query: CptFrontendMenuQuery = {},
): Promise<DistinctColumnResult> => {
  const res = await faccockpit.post<ApiEnvelope<DistinctColumnResult>>(
    `${API}/distinctColumn`,
    query,
    { params: { columnName } },
  );
  return res.data;
};

/** 按当前筛选条件导出 xlsx 并触发下载 */
export const exportMenus = async (query: CptFrontendMenuQuery): Promise<void> => {
  const { blob, filename } = await downloadFile(
    "post",
    `${API}/export`,
    query,
    "前端菜单.xlsx",
  );
  saveBlob(blob, filename);
};

/** 下载导入模板 */
export const downloadMenuTemplate = async (): Promise<void> => {
  const { blob, filename } = await downloadFile(
    "get",
    `${API}/getImportTemplate`,
    undefined,
    "前端菜单_导入模板.xlsx",
  );
  saveBlob(blob, filename);
};

/** 导入 xlsx（单文件单 sheet，逐行校验） */
export const importMenus = async (file: File): Promise<ImportResult> => {
  const form = new FormData();
  form.append("file", file);
  const res = await faccockpit.post<ApiEnvelope<ImportResult>>(
    `${API}/import`,
    form,
    {
      timeout: 120000,
      // 实例默认头是 application/json：不显式声明 multipart 的话，axios 会把
      // FormData 序列化成 JSON。浏览器会按 FormData 自动补 boundary。
      headers: { "Content-Type": "multipart/form-data" },
    },
  );
  return res.data;
};
