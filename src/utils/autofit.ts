import autofit from "autofit.js";

// 设计稿尺寸和公共参数：正常状态、全屏状态共用同一份配置
const AUTOFIT_OPTIONS = {
  dw: 2000,
  dh: 1000,
  resize: true,
  transition: 0.3,
  // autofit 默认 limit 为 0.1：当 |1 - scale| <= 0.1 时直接按 1 处理（不缩放）。
  // 全屏时视口等于整屏，1920x1080 下算出的 scale 约为 0.96，
  // 浏览器缩放到 90%~110% 时算出的 scale 也落在这一区间，会被吸附成 1，
  // 表现为全屏下改浏览器缩放比例页面不校正。置 0 表示始终按真实比例缩放，
  // 让全屏和普通窗口对浏览器缩放的校正行为保持一致。
  limit: 0,
};

// 全屏时临时挂到全屏元素上的 id，autofit 只接受选择器
const FULLSCREEN_ID = "fac-fullscreen";

// 正常状态：autofit 缩放整个应用
export function fitApp() {
  autofit.init({ ...AUTOFIT_OPTIONS, el: "#app" }, false);
}

// 按当前视口重新适配一次。
// 进入/退出全屏时浏览器会在全屏动画过程中派发 resize，最后一次可能取到动画中途的
// 视口尺寸，之后不再补发，导致缩放比例滞后、内容铺不满屏幕。
// autofit 没有暴露单独重算的方法，这里直接补发一次 resize 事件，
// 复用 init 时已注册的监听器重新计算（不 off/init，避免重复注册监听器）。
export function refitApp() {
  window.dispatchEvent(new Event("resize"));
}

// 以下两个函数是「把全屏元素当作缩放目标」方案的配套实现，当前方案用不到，保留备查。
// 当前 fac-div 的全屏对象是整个页面（documentElement），#app 仍是它的普通子节点，
// autofit 继续缩放 #app 就能在全屏下生效，不需要切换缩放目标。
export function fitFullscreen(el: HTMLElement) {
  autofit.off();
  el.id = FULLSCREEN_ID;
  autofit.init({ ...AUTOFIT_OPTIONS, el: `#${FULLSCREEN_ID}` }, false);
}

// 退出全屏：清掉全屏元素上的适配样式，并把 autofit 切回 #app
export function restoreFitApp() {
  autofit.off();
  const fullscreenEl = document.getElementById(FULLSCREEN_ID);
  if (fullscreenEl) fullscreenEl.removeAttribute("id");
  fitApp();
}
