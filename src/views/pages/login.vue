<template>
  <div class="login-bg">
    <div class="bg-grid"></div>
    <div class="bg-glow bg-glow-1"></div>
    <div class="bg-glow bg-glow-2"></div>

    <div class="login-container">
      <div class="login-header">
        <img class="logo" src="../../assets/img/logo.svg" alt="" />
        <div class="login-title">Fac Cockpit</div>
        <div class="login-subtitle">工厂驾驶舱 · 智能管理平台</div>
      </div>

      <el-form :model="param" :rules="rules" ref="login" size="large">
        <el-form-item prop="username">
          <el-input v-model="param.username" placeholder="用户名">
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
            placeholder="密码"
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
            label="记住密码"
          />
          <el-link type="primary" @click="$router.push('/reset-pwd')"
            >忘记密码</el-link
          >
        </div>
        <el-button
          class="login-btn"
          type="primary"
          size="large"
          @click="submitForm(login)"
          >登 录</el-button
        >
        <p class="login-tips">Tips : 请使用捷普App账号登录。</p>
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
import { ref, reactive } from "vue";
import { useTabsStore } from "@/store/tabs";
import { useMenuStore } from "@/store/menu";
import { useRouter } from "vue-router";
import { ElMessage } from "element-plus";
import type { FormInstance, FormRules } from "element-plus";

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
      ElMessage.success("登录成功");
      localStorage.setItem("vuems_name", param.username);
      await menuStore.loadMenus(param.username);
      router.push(menuStore.firstPath);
      if (checked.value) {
        localStorage.setItem("login-param", JSON.stringify(param));
      } else {
        localStorage.removeItem("login-param");
      }
    } else {
      ElMessage.error("登录失败");
      return false;
    }
  });
};

const tabs = useTabsStore();
tabs.clearTabs();
</script>

<style scoped>
/* ============ 背景层 ============ */
.login-bg {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 100%;
  overflow: hidden;
  background: radial-gradient(
    ellipse at top,
    #0f1e3d 0%,
    #0a1226 50%,
    #050a18 100%
  );
  font-family: "PingFang SC", "Microsoft YaHei", sans-serif;
}

/* 网格底纹 */
.bg-grid {
  position: absolute;
  inset: 0;
  background-image:
    linear-gradient(rgba(59, 130, 246, 0.06) 1px, transparent 1px),
    linear-gradient(90deg, rgba(59, 130, 246, 0.06) 1px, transparent 1px);
  background-size: 40px 40px;
  pointer-events: none;
}

/* 两个发光光斑 */
.bg-glow {
  position: absolute;
  border-radius: 50%;
  filter: blur(80px);
  opacity: 0.45;
  pointer-events: none;
}
.bg-glow-1 {
  width: 480px;
  height: 480px;
  background: #3b82f6;
  top: -120px;
  left: -100px;
}
.bg-glow-2 {
  width: 420px;
  height: 420px;
  background: #06b6d4;
  bottom: -100px;
  right: -80px;
}

/* ============ 登录卡片 ============ */
.login-container {
  position: relative;
  width: 420px;
  padding: 48px 44px 32px;
  border-radius: 16px;
  background: rgba(255, 255, 255, 0.06);
  border: 1px solid rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(20px);
  box-shadow:
    0 20px 60px rgba(0, 0, 0, 0.45),
    inset 0 1px 0 rgba(255, 255, 255, 0.08);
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
  filter: drop-shadow(0 0 12px rgba(59, 130, 246, 0.6));
}

.login-title {
  font-size: 24px;
  font-weight: 700;
  color: #f1f5f9;
  letter-spacing: 2px;
  background: linear-gradient(90deg, #60a5fa, #22d3ee);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.login-subtitle {
  margin-top: 6px;
  font-size: 13px;
  color: #94a3b8;
  letter-spacing: 1px;
}

/* ============ 表单控件 ============ */
.login-container :deep(.el-form-item) {
  margin-bottom: 22px;
}

.login-container :deep(.el-input__wrapper) {
  background: rgba(15, 30, 61, 0.6);
  border-radius: 8px;
  box-shadow: 0 0 0 1px rgba(148, 163, 184, 0.25) inset;
  transition: all 0.25s;
}

.login-container :deep(.el-input__wrapper:hover),
.login-container :deep(.el-input__wrapper.is-focus) {
  box-shadow:
    0 0 0 1px rgba(59, 130, 246, 0.8) inset,
    0 0 12px rgba(59, 130, 246, 0.35);
}

.login-container :deep(.el-input__inner) {
  color: #e2e8f0;
}

.login-container :deep(.el-input__inner::placeholder) {
  color: #64748b;
}

.login-container :deep(.el-input-group__prepend) {
  background: rgba(59, 130, 246, 0.15);
  color: #60a5fa;
  border-right: 1px solid rgba(148, 163, 184, 0.15);
  border-radius: 8px 0 0 8px;
}

/* 记住密码 / 忘记密码 */
.pwd-tips {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 13px;
  margin: -6px 0 22px;
  color: #94a3b8;
}

.pwd-checkbox :deep(.el-checkbox__label) {
  color: #94a3b8;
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
  background: linear-gradient(90deg, #2563eb 0%, #06b6d4 100%);
  box-shadow: 0 8px 20px rgba(37, 99, 235, 0.4);
  transition: all 0.25s;
}

.login-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 12px 28px rgba(37, 99, 235, 0.55);
  background: linear-gradient(90deg, #3b82f6 0%, #22d3ee 100%);
}

/* 提示文字 */
.login-tips {
  margin-top: 18px;
  font-size: 13px;
  color: #758396;
  text-align: center;
}

.login-text {
  margin-top: 10px;
  font-size: 13px;
  color: #94a3b8;
  text-align: center;
}

/* 页脚 */
.login-footer {
  margin-top: 28px;
  padding-top: 18px;
  border-top: 1px solid rgba(148, 163, 184, 0.12);
  font-size: 11px;
  color: #929eae;
  text-align: center;
  letter-spacing: 1px;
}
</style>
