/**
 * 菜单配置页的纯函数工具：建树、收集子树编码、生成菜单编码。
 * 树组件与新增/编辑弹窗共用，避免两处各写一套归并逻辑。
 */
import type { CptFrontendMenuVO } from "@/api/cptFrontendMenu";

/** 菜单树的本地形态：在原 VO 上挂 children */
export interface MenuTreeNode extends CptFrontendMenuVO {
  children: MenuTreeNode[];
}

/** 按 menuParentCode 归并成树；孤儿节点（父级已删）提升为根；同级按 sortOrder 升序 */
export function buildMenuTree(list: CptFrontendMenuVO[]): MenuTreeNode[] {
  const map = new Map<string, MenuTreeNode>();
  list.forEach((row) => map.set(row.menuCode, { ...row, children: [] }));

  const roots: MenuTreeNode[] = [];
  map.forEach((node) => {
    const parent = node.menuParentCode ? map.get(node.menuParentCode) : undefined;
    if (parent && parent !== node) {
      parent.children.push(node);
    } else {
      roots.push(node);
    }
  });

  const sortLevel = (nodes: MenuTreeNode[]): MenuTreeNode[] => {
    nodes.sort(
      (a, b) =>
        a.sortOrder - b.sortOrder || a.menuName.localeCompare(b.menuName),
    );
    nodes.forEach((item) => sortLevel(item.children));
    return nodes;
  };

  return sortLevel(roots);
}

/** 收集某个节点自身 + 所有后代的 menuCode（用于「含子级」筛选、父级防自环） */
export function collectSubtreeCodes(
  list: CptFrontendMenuVO[],
  rootCode: string,
): string[] {
  const childrenMap = new Map<string, string[]>();
  list.forEach((row) => {
    const parent = row.menuParentCode || "";
    const bucket = childrenMap.get(parent);
    if (bucket) {
      bucket.push(row.menuCode);
    } else {
      childrenMap.set(parent, [row.menuCode]);
    }
  });

  const result: string[] = [];
  const stack = [rootCode];
  const seen = new Set<string>();
  while (stack.length) {
    const code = stack.pop() as string;
    if (seen.has(code)) continue;
    seen.add(code);
    result.push(code);
    const children = childrenMap.get(code);
    if (children) stack.push(...children);
  }
  return result;
}

// 去掉 0/O/1/I 等易混字符，便于人工核对
const CODE_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

/** 生成 8 位大写字母 + 数字的菜单编码（后端要求 NanoId 风格） */
export function generateMenuCode(length = 8): string {
  let code = "";
  for (let i = 0; i < length; i += 1) {
    code += CODE_CHARS.charAt(Math.floor(Math.random() * CODE_CHARS.length));
  }
  return code;
}

/**
 * 本页用到的权限码（与后端 @SaCheckPermission 一一对应）
 * 页面本身默认可见，按钮按这些码做 disabled。
 */
export const MENU_PERM = {
  get: "cockpit.cptFrontendMenu.get",
  page: "cockpit.cptFrontendMenu.page",
  pageAll: "cockpit.cptFrontendMenu.pageAll",
  create: "cockpit.cptFrontendMenu.create",
  update: "cockpit.cptFrontendMenu.update",
  delete: "cockpit.cptFrontendMenu.delete",
  batchDelete: "cockpit.cptFrontendMenu.batchDelete",
  import: "cockpit.cptFrontendMenu.import",
  export: "cockpit.cptFrontendMenu.export",
  template: "cockpit.cptFrontendMenu.getImportTemplate",
};

