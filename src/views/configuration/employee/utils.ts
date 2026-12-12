/**
 * 员工信息页的纯函数工具：权限码常量与展示格式化。
 */
import type {
  EmployeeCostCenterVO,
  EmployeeRelatedVO,
} from "@/api/cptEmployee";

/**
 * 本页用到的权限码（与后端 @SaCheckPermission 一一对应）
 * 注意 FM / Leader / 成本中心的写接口复用 update（后端 PermissionCatalog 是"资源 × 动作"笛卡尔积，
 * 加动作会凭空造权限点），所以二级弹层将来也只认这一个码。
 */
export const CPT_EMPLOYEE_PERM = {
  page: "cockpit.cptEmployee.page",
  get: "cockpit.cptEmployee.get",
  update: "cockpit.cptEmployee.update",
  delete: "cockpit.cptEmployee.delete",
  create: "cockpit.cptEmployee.create",
};

/** 关联段的单行文案：`姓名（工号）`；两样都没有时给占位符 */
export function relationText(
  relation: EmployeeRelatedVO | null,
  empty = "—",
): string {
  if (!relation) return empty;
  const name = relation.name?.trim();
  const loginName = relation.loginName?.trim();
  if (name && loginName) return `${name}（${loginName}）`;
  if (name) return name;
  if (loginName) return loginName;
  return empty;
}

/**
 * 成本中心的展示文案：`名称（ID）`；名称为空（主数据待维护 / 主数据缺失）时用「未命名」占位。
 * 后端只下发 name=null，不拼中文——中英两套语言包都靠这里出文案。
 */
export function costCenterLabel(item: EmployeeCostCenterVO, notConfigured: string): string {
  const name = item.name?.trim() || notConfigured;
  return `${name}（${item.costCenterId}）`;
}

/**
 * 取一行的成本中心展示数组。
 * 优先用 costCenters（含名称）；老响应/老缓存里只有 costCenterIds 时降级成"全部未命名"，
 * 保证表格不会因为后端加了字段改动而白屏。
 */
export function costCenterItemsOf(row: {
  costCenters?: EmployeeCostCenterVO[] | null;
  costCenterIds?: string[] | null;
}): EmployeeCostCenterVO[] {
  if (row.costCenters && row.costCenters.length > 0) return row.costCenters;
  return (row.costCenterIds ?? []).map((costCenterId) => ({
    costCenterId,
    name: null,
  }));
}

/** 空字符串归一成 null：后端"全量覆盖"语义下，空串与 null 都会落库为空，这里统一成 null 更干净 */
export function blankToNull(value: string | null | undefined): string | null {
  const trimmed = (value ?? "").trim();
  return trimmed === "" ? null : trimmed;
}

/**
 * 后端下发的是 `LocalDateTime` 的 ISO 串（2026-12-07T15:17:02），表格/弹窗只展示到分钟。
 * 与菜单配置页 formatTime 同一口径，不额外引 dayjs。
 */
export function formatTime(value: string | null | undefined): string {
  if (!value) return "—";
  return value.replace("T", " ").slice(0, 16);
}
