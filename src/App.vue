<template>
	<el-config-provider :locale="epLocale">
		<router-view />
	</el-config-provider>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { ElConfigProvider } from 'element-plus';
import zhCn from 'element-plus/es/locale/lang/zh-cn';
import en from 'element-plus/es/locale/lang/en';
import { useThemeStore } from './store/theme';
import { useLocaleStore } from './store/locale';

const theme = useThemeStore();
theme.initTheme();

// Element Plus 内置文案（分页、日期、空状态等）跟随应用语言
const localeStore = useLocaleStore();
const epLocale = computed(() => (localeStore.lang === 'en' ? en : zhCn));
</script>
<style>
@import './assets/css/main.css';
</style>
