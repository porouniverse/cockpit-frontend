/**
 * 复制文本到剪贴板。
 *
 * 优先用 Clipboard API（要求 secure context）；http 内网地址下该 API 不可用，
 * 回退到临时 textarea + execCommand，保证在 10.114.x.x 这类内网环境也能复制。
 *
 * @returns 是否成功，提示文案由调用方决定
 */
export async function copyText(text: string): Promise<boolean> {
  if (!text) return false;

  if (navigator.clipboard && window.isSecureContext) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // 权限被拒或页面失焦：继续走回退方案
    }
  }

  try {
    const area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    // 固定在视口外，避免复制时页面跳动
    area.style.position = "fixed";
    area.style.top = "-1000px";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    area.setSelectionRange(0, text.length);
    const ok = document.execCommand("copy");
    document.body.removeChild(area);
    return ok;
  } catch {
    return false;
  }
}
