/**
 * 后端 cockpit（CptConfig 系统参数配置）接口封装
 *
 * 契约要点（对照后端 CptConfigController）：
 * - 统一响应体 { code, message, data }；页面拿到的直接是 data。
 * - 更新是全量覆盖 + version 乐观锁：业务字段传 null 即清空。
 * - 分页返回的每行额外带 redisKey / cacheExists / cacheConsistent（对账三态），
 *   其余接口（新增/更新/按主键查询）这三个字段为 undefined。
 * - 刷新缓存：ids 为空=全量（覆盖写全部 + 清理孤儿 key），传 ids=只回填这几行。
 */
import faccockpit, { downloadFile } from "@/https/faccockpit";
import { saveBlob } from "@/utils/download";
import type { ApiEnvelope, PageResult } from "./cptFrontendMenu";

const API = "/v1/admin/cptConfig";

/** cpt_config 视图（含审计字段与缓存对账字段） */
export interface CptConfigVO {
  id: number;
  configKey: string;
  configValue: string;
  valueType: string;
  groupCode: string;
  remark: string | null;
  isSensitive: number;
  sortOrder: number;
  version: number;
  createdAt: string;
  createdBy: string;
  createdByName: string;
  updatedAt: string;
  updatedBy: string;
  updatedByName: string;

  /** 缓存对账三字段：只有分页接口返回，其余接口为 undefined */
  redisKey?: string;
  cacheExists?: boolean;
  cacheConsistent?: boolean;
}

/** 查询条件（page / count / pageAll / export 共用；等值匹配，空串视为不筛选） */
export interface CptConfigQuery {
  id?: number | null;
  configKey?: string | null;
  configValue?: string | null;
  valueType?: string | null;
  groupCode?: string | null;
  remark?: string | null;
  isSensitive?: number | null;
  sortOrder?: number | null;
  createdAtMin?: string | null;
  createdAtMax?: string | null;
  updatedAtMin?: string | null;
  updatedAtMax?: string | null;
  pageNum?: number;
  pageSize?: number;
  orderBy?: string[];
}

/** 新增载荷（id / version / 审计字段不接受客户端传入） */
export interface CptConfigCreatePayload {
  configKey: string;
  configValue: string;
  valueType: string;
  groupCode: string;
  remark: string | null;
  isSensitive: number;
  sortOrder: number;
}

/** 更新载荷（全量覆盖，必须回传 version） */
export interface CptConfigUpdatePayload extends CptConfigCreatePayload {
  id: number;
  version: number;
}

/** 刷新缓存统计 */
export interface CptConfigCacheRefreshResult {
  total: number;
  refreshed: number;
  unchanged: number;
  evicted: number;
}

/** 新增单条 */
export const createConfig = async (
  payload: CptConfigCreatePayload,
): Promise<CptConfigVO> => {
  const res = await faccockpit.post<ApiEnvelope<CptConfigVO>>(
    `${API}/create`,
    payload,
  );
  return res.data;
};

/** 更新单条（全量覆盖 + 乐观锁） */
export const updateConfig = async (
  payload: CptConfigUpdatePayload,
): Promise<CptConfigVO> => {
  const res = await faccockpit.post<ApiEnvelope<CptConfigVO>>(
    `${API}/update`,
    payload,
  );
  return res.data;
};

/** 删除单条（软删除，幂等） */
export const deleteConfig = async (id: number): Promise<void> => {
  await faccockpit.post<ApiEnvelope<null>>(`${API}/delete`, { id });
};

/** 按主键查询（编辑前取最新的 version 与字段） */
export const getConfig = async (id: number): Promise<CptConfigVO> => {
  const res = await faccockpit.get<ApiEnvelope<CptConfigVO>>(`${API}/get`, {
    id,
  });
  return res.data;
};

/** 条件分页查询（每行含缓存对账字段） */
export const pageConfigs = async (
  query: CptConfigQuery,
): Promise<PageResult<CptConfigVO>> => {
  const res = await faccockpit.post<ApiEnvelope<PageResult<CptConfigVO>>>(
    `${API}/page`,
    query,
  );
  return res.data;
};

/** 按当前筛选条件导出 xlsx */
export const exportConfigs = async (query: CptConfigQuery): Promise<void> => {
  const { blob, filename } = await downloadFile(
    "post",
    `${API}/export`,
    query,
    "系统参数配置.xlsx",
  );
  saveBlob(blob, filename);
};

/**
 * 以数据库为准刷新缓存。
 * @param ids 为空/不传表示全量刷新（含孤儿 key 清理）
 */
export const refreshCache = async (
  ids?: number[],
): Promise<CptConfigCacheRefreshResult> => {
  const res = await faccockpit.post<ApiEnvelope<CptConfigCacheRefreshResult>>(
    `${API}/refreshCache`,
    ids && ids.length ? { ids } : {},
  );
  return res.data;
};
