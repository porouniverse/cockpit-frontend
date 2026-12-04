<template>
	<el-config-provider :locale="zhCn">
		<router-view />
	</el-config-provider>
</template>

<script setup lang="ts">
import { ElConfigProvider } from 'element-plus';
import zhCn from 'element-plus/es/locale/lang/zh-cn';
import { useThemeStore } from './store/theme';
import { useSidebarStore } from './store/sidebar';

const theme = useThemeStore();
theme.initTheme();
// 菜单主题颜色同步到 CSS 变量，侧边栏样式从变量取色
useSidebarStore().initColors();
</script>
<style>
@import './assets/css/main.css';
</style>
