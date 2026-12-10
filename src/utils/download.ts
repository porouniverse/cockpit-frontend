// 浏览器侧文件保存：把接口返回的 Blob 落成本地文件
export function saveBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.style.display = "none";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  // 立即 revoke 会让部分浏览器中断下载，延迟释放更稳
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
