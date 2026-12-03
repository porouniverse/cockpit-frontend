const imageMap = import.meta.glob(
  "../assets/**/*.{png,jpg,jpeg,gif,svg,webp}",
  { eager: true, import: "default" },
) as Record<string, string>;

//动态获取本地图片路径
//示例：  <img :src="getDynamicImage('/assets/img/sample1.jpg')" alt="动态图片" />

export function getDynamicImage(path: string, fallback = ""): string {
  const key = path
    .replace(/^\/+/, "") // 去掉开头的 /
    .replace(/^assets\//, ""); // 去掉 assets/ 前缀
  return imageMap[`../assets/${key}`] ?? fallback;
}
