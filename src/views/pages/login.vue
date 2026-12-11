<template>
  <div class="login-bg">
    <div class="bg-grid"></div>
    <div class="bg-glow bg-glow-1"></div>
    <div class="bg-glow bg-glow-2"></div>
    <div v-if="!isDark" class="bg-sheen"></div>

    <div class="top-actions">
      <button
        class="theme-toggle"
        type="button"
        :title="isDark ? t('login.switchToLight') : t('login.switchToDark')"
        @click="toggleTheme"
      >
        <el-icon>
          <Moon v-if="!isDark" />
          <Sunny v-else />
        </el-icon>
      </button>
      <button
        class="theme-toggle"
        type="button"
        :title="t('login.switchLang')"
        @click="toggleLang()"
      >
        <span class="lang-mark">{{ lang === "en" ? "中" : "EN" }}</span>
      </button>
    </div>

    <div class="login-container">
      <div class="login-header">
        <img class="logo" src="../../assets/img/logo.svg" alt="" />
        <div class="login-title">Fac Cockpit</div>
        <div class="login-subtitle">{{ t("login.subtitle") }}</div>
      </div>

      <el-form :model="param" :rules="rules" ref="login" size="large">
        <el-form-item prop="username">
          <el-input v-model="param.username" :placeholder="t('login.username')">
            <template #prepend>
              <el-icon>
                <User />
              </el-icon>
            </template>
          </el-input>
        </el-form-item>
        <el-form-item prop="password">
          <el-input
            type="password"
            :placeholder="t('login.password')"
            v-model="param.password"
            @keyup.enter="submitForm(login)"
            show-password
          >
            <template #prepend>
              <el-icon>
                <Lock />
              </el-icon>
            </template>
          </el-input>
        </el-form-item>
        <div class="pwd-tips">
          <el-checkbox
            class="pwd-checkbox"
            v-model="checked"
            :label="t('login.remember')"
          />
          <!-- <el-link type="primary" @click="$router.push('/reset-pwd')">{{
            t("login.forgot")
          }}</el-link> -->
        </div>
        <el-button
          class="login-btn"
          type="primary"
          size="large"
          @click="submitForm(login)"
          >{{ t("login.submit") }}</el-button
        >
        <p class="login-tips">{{ t("login.tips") }}</p>
        <!-- <p class="login-text">
          没有账号？<el-link type="primary" @click="$router.push('/register')"
            >立即注册</el-link
          >
        </p> -->
      </el-form>

      <div class="login-footer">© 2026 JABIL · Factory Cockpit</div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, reactive } from "vue";
import { useTabsStore } from "@/store/tabs";
import { useMenuStore } from "@/store/menu";
import { useThemeStore } from "@/store/theme";
import { useUserStore } from "@/store/user";
import { useTranslate } from "@/hooks/useTranslate";
import { useRouter } from "vue-router";
import { ElMessage } from "element-plus";
import type { FormInstance, FormRules } from "element-plus";
import { faccockpitlogin } from "@/api/login";
import { ensureMenusReady } from "@/router";

interface LoginInfo {
  username: string;
  password: string;
}

const lgStr = localStorage.getItem("login-param");
const defParam = lgStr ? JSON.parse(lgStr) : null;
const checked = ref(lgStr ? true : false);

const router = useRouter();
const menuStore = useMenuStore();
const param = reactive<LoginInfo>({
  username: defParam ? defParam.username : "",
  password: defParam ? defParam.password : "",
});

// 登录页没有头部，自带一个日夜切换入口；以按钮为圆心播放主题过渡
const themeStore = useThemeStore();
const userStore = useUserStore();
const { t, lang, toggleLang } = useTranslate();
const isDark = computed(() => themeStore.mode === "dark");
const toggleTheme = (event: MouseEvent) => {
  const rect = (event.currentTarget as HTMLElement).getBoundingClientRect();
  themeStore.toggleMode({
    x: rect.left + rect.width / 2,
    y: rect.top + rect.height / 2,
  });
};

const rules: FormRules = {
  username: [
    {
      required: true,
      message: "请输入用户名",
      trigger: "blur",
    },
  ],
  password: [{ required: true, message: "请输入密码", trigger: "blur" }],
};
const login = ref<FormInstance>();
const submitForm = (formEl: FormInstance | undefined) => {
  if (!formEl) return;
  formEl.validate(async (valid: boolean) => {
    if (valid) {
      const res = await faccockpitlogin({
        userCode: param.username,
        password: param.password,
      });
      if (res.code == 0 && res.message == "ok") {
        // 拦截器从 localStorage.token 取 token；user store 同时持久化用户信息
        userStore.setLogin(res.data);
        ElMessage.success("登录成功");
        // 菜单与动态路由均由接口生成，注册完成后再跳转
        await ensureMenusReady();
        router.push(menuStore.firstPath);
        if (checked.value) {
          localStorage.setItem("login-param", JSON.stringify(param));
        } else {
          localStorage.removeItem("login-param");
        }
      }
    } else {
      ElMessage.error("请填写完全");
      return false;
    }
  });
};

const tabs = useTabsStore();
tabs.clearTabs();
</script>

<style>
/* 日夜两套令牌。放在全局样式里：scoped 中的 :global(html.dark) .login-bg
   会被编译成 html.dark（丢掉 .login-bg），变量落在 html 上，
   而组件自身声明的同名变量优先级更高，会把暗色值盖住 */
.login-bg {
  /* 日间：浅色空气感 */
  --lg-bg: radial-gradient(
    ellipse at 50% -10%,
    #e6efff 0%,
    #f2f6fd 48%,
    #e8edf7 100%
  );
  --lg-grid: color-mix(in srgb, var(--el-color-primary) 10%, transparent);
  --lg-glow-1: #8bb8ff;
  --lg-glow-2: #7ce7f2;
  --lg-glow-opacity: 0.38;
  --lg-sheen: linear-gradient(
    115deg,
    transparent 35%,
    rgba(255, 255, 255, 0.6) 50%,
    transparent 65%
  );
  --lg-card-bg: color-mix(in srgb, #ffffff 74%, transparent);
  --lg-card-border: color-mix(in srgb, var(--page-text-color) 10%, transparent);
  --lg-card-shadow:
    0 24px 64px color-mix(in srgb, #1e40af 16%, transparent),
    inset 0 1px 0 rgba(255, 255, 255, 0.85);
  --lg-title-a: #1d4ed8;
  --lg-title-b: #0e7490;
  --lg-muted: color-mix(in srgb, var(--page-text-color) 56%, transparent);
  --lg-faint: color-mix(in srgb, var(--page-text-color) 44%, transparent);
  --lg-divider: color-mix(in srgb, var(--page-text-color) 10%, transparent);
  --lg-prepend-bg: color-mix(in srgb, var(--el-color-primary) 12%, transparent);
  --lg-logo-glow: rgba(37, 99, 235, 0.35);
}

/* 夜间：深蓝科技感 */
html.dark .login-bg {
  --lg-bg: radial-gradient(
    ellipse at top,
    #0f1e3d 0%,
    #0a1226 50%,
    #050a18 100%
  );
  --lg-grid: rgba(59, 130, 246, 0.06);
  --lg-glow-1: #3b82f6;
  --lg-glow-2: #06b6d4;
  --lg-glow-opacity: 0.45;
  --lg-card-bg: rgba(255, 255, 255, 0.06);
  --lg-card-border: rgba(255, 255, 255, 0.1);
  --lg-card-shadow:
    0 20px 60px rgba(0, 0, 0, 0.45), inset 0 1px 0 rgba(255, 255, 255, 0.08);
  --lg-title-a: #60a5fa;
  --lg-title-b: #22d3ee;
  --lg-muted: #94a3b8;
  --lg-faint: #758396;
  --lg-divider: rgba(148, 163, 184, 0.12);
  --lg-prepend-bg: rgba(59, 130, 246, 0.15);
  --lg-logo-glow: rgba(59, 130, 246, 0.6);
}
</style>

<style scoped>
.login-bg {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 100%;
  overflow: hidden;
  font-family: "PingFang SC", "Microsoft YaHei", sans-serif;

  background: var(--lg-bg);
}

/* ============ 背景层 ============ */
.bg-grid {
  position: absolute;
  inset: 0;
  background-image:
    linear-gradient(var(--lg-grid) 1px, transparent 1px),
    linear-gradient(90deg, var(--lg-grid) 1px, transparent 1px);
  background-size: 40px 40px;
  pointer-events: none;
}

.bg-glow {
  position: absolute;
  border-radius: 50%;
  filter: blur(80px);
  opacity: var(--lg-glow-opacity);
  pointer-events: none;
}
.bg-glow-1 {
  width: 480px;
  height: 480px;
  background: var(--lg-glow-1);
  top: -120px;
  left: -100px;
}
.bg-glow-2 {
  width: 420px;
  height: 420px;
  background: var(--lg-glow-2);
  bottom: -100px;
  right: -80px;
}

/* 日间专属：一道柔光斜扫，和夜间的深色光斑形成两套气质 */
.bg-sheen {
  position: absolute;
  inset: -20%;
  background: var(--lg-sheen);
  opacity: 0.5;
  transform: rotate(-4deg);
  pointer-events: none;
}

/* ============ 右上角：日夜 / 语言切换 ============ */
.top-actions {
  position: absolute;
  top: 24px;
  right: 28px;
  z-index: 3;
  display: flex;
  gap: 10px;
}

.theme-toggle {
  display: grid;
  place-items: center;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  border: 1px solid var(--lg-card-border);
  background: var(--lg-card-bg);
  color: var(--lg-muted);
  backdrop-filter: blur(10px);
  cursor: pointer;
  font-size: 18px;
  transition:
    color 0.2s ease,
    border-color 0.2s ease,
    transform 0.2s ease;
}
.theme-toggle:hover {
  color: var(--el-color-primary);
  border-color: color-mix(in srgb, var(--el-color-primary) 40%, transparent);
  transform: translateY(-1px);
}

/* 语言按钮文字：显示将要切换到的语言 */
.lang-mark {
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0;
}

/* ============ 登录卡片 ============ */
.login-container {
  position: relative;
  width: 420px;
  padding: 48px 44px 32px;
  border-radius: 16px;
  background: var(--lg-card-bg);
  border: 1px solid var(--lg-card-border);
  backdrop-filter: blur(20px);
  box-shadow: var(--lg-card-shadow);
  box-sizing: border-box;
  z-index: 2;
}

/* 顶部 logo + 标题 */
.login-header {
  display: flex;
  flex-direction: column;
  align-items: center;
  margin-bottom: 36px;
}

.logo {
  width: 48px;
  height: 48px;
  margin-bottom: 14px;
  filter: drop-shadow(0 0 12px var(--lg-logo-glow));
}

.login-title {
  font-size: 24px;
  font-weight: 700;
  letter-spacing: 2px;
  background: linear-gradient(90deg, var(--lg-title-a), var(--lg-title-b));
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.login-subtitle {
  margin-top: 6px;
  font-size: 13px;
  color: var(--lg-muted);
  letter-spacing: 1px;
}

/* ============ 表单控件 ============ */
.login-container :deep(.el-form-item) {
  margin-bottom: 22px;
}

.login-container :deep(.el-input__wrapper) {
  border-radius: 8px;
  transition:
    box-shadow 0.25s,
    background-color 0.25s;
}

.login-container :deep(.el-input__wrapper.is-focus) {
  box-shadow:
    0 0 0 1px var(--el-color-primary) inset,
    0 0 12px color-mix(in srgb, var(--el-color-primary) 30%, transparent);
}

.login-container :deep(.el-input-group__prepend) {
  background: var(--lg-prepend-bg);
  color: var(--el-color-primary);
  border-radius: 8px 0 0 8px;
}

/* 记住密码 / 忘记密码 */
.pwd-tips {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 13px;
  margin: -6px 0 22px;
  color: var(--lg-muted);
}

.pwd-checkbox :deep(.el-checkbox__label) {
  color: var(--lg-muted);
  font-size: 13px;
}

/* 登录按钮 */
.login-btn {
  display: block;
  width: 100%;
  height: 44px;
  font-size: 15px;
  font-weight: 600;
  letter-spacing: 4px;
  border: none;
  border-radius: 8px;
  background: linear-gradient(
    90deg,
    var(--el-color-primary),
    color-mix(in srgb, var(--el-color-primary) 55%, #06b6d4)
  );
  box-shadow: 0 8px 20px
    color-mix(in srgb, var(--el-color-primary) 40%, transparent);
  transition: all 0.25s;
}

.login-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 12px 28px
    color-mix(in srgb, var(--el-color-primary) 55%, transparent);
  background: linear-gradient(
    90deg,
    color-mix(in srgb, var(--el-color-primary) 90%, #60a5fa),
    color-mix(in srgb, var(--el-color-primary) 45%, #22d3ee)
  );
}

/* 提示文字 */
.login-tips {
  margin-top: 18px;
  font-size: 13px;
  color: var(--lg-faint);
  text-align: center;
}

.login-text {
  margin-top: 10px;
  font-size: 13px;
  color: var(--lg-muted);
  text-align: center;
}

/* 页脚 */
.login-footer {
  margin-top: 28px;
  padding-top: 18px;
  border-top: 1px solid var(--lg-divider);
  font-size: 11px;
  color: var(--lg-faint);
  text-align: center;
  letter-spacing: 1px;
}
</style>
