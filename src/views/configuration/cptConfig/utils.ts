/**
 * cptConfig 页面的纯函数工具：权限码常量、值类型选项、缓存对账三态判定。
 */
import type { CptConfigVO } from "@/api/cptConfig";

/**
 * 本页用到的权限码（与后端 @SaCheckPermission 一一对应）
 * 注意 refresh 复用的是 cockpit.cptConfig.update —— 刷新本质是以库为准重写缓存。
 */
export const CPT_CONFIG_PERM = {
  page: "cockpit.cptConfig.page",
  get: "cockpit.cptConfig.get",
  create: "cockpit.cptConfig.create",
  update: "cockpit.cptConfig.update",
  delete: "cockpit.cptConfig.delete",
  export: "cockpit.cptConfig.export",
};

/** value_type 取值（后端按此解释 config_value） */
export const VALUE_TYPES = [
  "string",
  "int",
  "long",
  "decimal",
  "bool",
  "json",
] as const;

/**
 * 对账三态：
 * - consistent：缓存存在且与库一致
 * - diff：缓存存在但与库不一致
 * - missing：缓存里没有这个 key（未预热或被驱逐）
 * 返回 null 表示该行没有对账信息（非分页接口的数据）。
 */
export type CacheState = "consistent" | "diff" | "missing";

export function cacheStateOf(row: CptConfigVO): CacheState | null {
  if (row.cacheExists === undefined || row.cacheExists === null) return null;
  if (!row.cacheExists) return "missing";
  return row.cacheConsistent ? "consistent" : "diff";
}

/** config_value 在表格里单行展示：压掉换行与多余空白，完整值看 tooltip 或弹窗 */
export function singleLine(value: string | null): string {
  if (!value) return "";
  return value.replace(/\s+/g, " ").trim();
}
