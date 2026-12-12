/**
 * 后端 cockpit（CptEmployee 员工信息）接口封装
 *
 * 契约要点（对照后端 CptEmployeeController）：
 * - 分页每一行是"综合详情"：`cpt_employee` 主表字段平铺，再挂 `fm` / `leader` / `costCenterIds`；
 * - `loginName` 是业务唯一键，也是三张关联表的关联键，**只读**，更新接口不接受它；
 * - 主表更新是**全量覆盖** + `version` 乐观锁：业务字段必须全部回传，某个字段传 null 即清空；
 * - FM / Leader / 成本中心是三个独立写边界（`/fm/update`、`/leader/update`、`/costCenter/update`），
 *   本期页面只接主表更新，这三段走二级弹层，接口未接。
 */
import faccockpit from "@/https/faccockpit";
import type { ApiEnvelope, PageResult } from "./cptFrontendMenu";

const API = "/v1/admin/cptEmployee";

/**
 * 关联员工段（FM / Leader 共用一个形状）。
 * - `version` 是该关联行的乐观锁令牌；该员工没有关联行时整个段为 null；
 * - `name` 是服务端算好的展示名（在职员工姓名优先，历史数据回退导入快照）。
 */
export interface EmployeeRelatedVO {
  loginName: string | null;
  name: string | null;
  version: number | null;
}

/**
 * 成本中心展示项（只读）。
 * `name` 为空 = 主数据未维护或主数据缺失，由前端渲染成「未命名」；
 * 写接口只认 id（`costCenterIds` / `expectedIds`），这个对象不要回传。
 */
export interface EmployeeCostCenterVO {
  costCenterId: string;
  name: string | null;
}

/** 综合详情视图（分页行 / 按主键查询同形） */
export interface CptEmployeeDetailVO {
  id: number;
  plantCode: string | null;
  loginName: string;
  workdayId: string | null;
  sapId: string | null;
  employeeChiName: string | null;
  engName: string | null;
  workEmail: string | null;
  jobTitle: string | null;
  /** 主表乐观锁版本号 */
  version: number;
  fm: EmployeeRelatedVO | null;
  leader: EmployeeRelatedVO | null;
  /** 成本中心 ID 集合（升序去重），同时是集合级乐观锁令牌（写回时作 expectedIds） */
  costCenterIds: string[];
  /** 成本中心名称视图：与 costCenterIds 同序同长，仅展示用 */
  costCenters: EmployeeCostCenterVO[];
  createdAt: string;
  createdBy: string;
  createdByName: string;
  updatedAt: string;
  updatedBy: string;
  updatedByName: string;
}

/**
 * 查询条件（page / count / pageAll / export 共用；等值匹配，空串视为不筛选）。
 * fmLoginName / leaderLoginName / costCenterId 落在关联表上，后端用 EXISTS 子查询表达。
 */
export interface CptEmployeeQuery {
  id?: number | null;
  plantCode?: string | null;
  loginName?: string | null;
  workdayId?: string | null;
  sapId?: string | null;
  employeeChiName?: string | null;
  engName?: string | null;
  workEmail?: string | null;
  jobTitle?: string | null;
  fmLoginName?: string | null;
  leaderLoginName?: string | null;
  costCenterId?: string | null;
  pageNum?: number;
  pageSize?: number;
  orderBy?: string[];
}

/**
 * 主表更新载荷（全量覆盖）。
 * 不含 loginName：服务端 DTO 里没有这个分量，传了也会被忽略，前端不该把它放进请求体。
 */
export interface CptEmployeeUpdatePayload {
  id: number;
  version: number;
  plantCode: string;
  workdayId: string | null;
  sapId: string | null;
  employeeChiName: string | null;
  engName: string | null;
  workEmail: string | null;
  jobTitle: string | null;
}

/** 条件分页查询（行 = 主表 + FM + Leader + 成本中心） */
export const pageEmployees = async (
  query: CptEmployeeQuery,
): Promise<PageResult<CptEmployeeDetailVO>> => {
  const res = await faccockpit.post<
    ApiEnvelope<PageResult<CptEmployeeDetailVO>>
  >(`${API}/page`, query);
  return res.data;
};

/** 按主键查综合详情（打开编辑弹窗前取最新 version） */
export const getEmployee = async (
  id: number,
): Promise<CptEmployeeDetailVO> => {
  const res = await faccockpit.get<ApiEnvelope<CptEmployeeDetailVO>>(
    `${API}/get`,
    { id },
  );
  return res.data;
};

/** 更新员工主表字段（全量覆盖 + 乐观锁） */
export const updateEmployee = async (
  payload: CptEmployeeUpdatePayload,
): Promise<CptEmployeeDetailVO> => {
  // 后端 /update 返回主表 VO，这里只关心"成功与否 + 拿到最新 version"之外的字段一律以 get 为准
  const res = await faccockpit.post<ApiEnvelope<CptEmployeeDetailVO>>(
    `${API}/update`,
    payload,
  );
  return res.data;
};
