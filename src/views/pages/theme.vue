<template>
    <el-card class="mgb20" shadow="hover">
        <template #header>
            <div class="content-title">系统主题</div>
        </template>
        <div class="theme-list">
            <div
                v-for="item in themes"
                :key="item.name"
                class="theme-item preset-item"
                :class="{ active: themeStore.mode === item.name }"
                @click="selectTheme(item, $event)"
            >
                <div class="preset-preview">
                    <div class="preset-preview-header" :style="{ backgroundColor: item.headerBg }"></div>
                    <div class="preset-preview-body">
                        <div class="preset-preview-sidebar" :style="{ backgroundColor: item.sidebarBg }"></div>
                        <div class="preset-preview-content" :style="{ backgroundColor: item.pageBg }">
                            <span class="preset-dot" :style="{ backgroundColor: item.primary }"></span>
                            <span class="preset-dot" :style="{ backgroundColor: item.primary }"></span>
                        </div>
                    </div>
                </div>
                <div class="preset-name">{{ item.label }}</div>
                <div class="preset-desc">{{ item.desc }}</div>
            </div>
        </div>
        <div class="flex-center">
            <el-button @click="themeStore.setMode('light')">恢复日间</el-button>
        </div>
    </el-card>
</template>

<script setup lang="ts">
import { useThemeStore, type ThemeMode } from '@/store/theme';

interface ThemeOption {
    name: ThemeMode;
    label: string;
    desc: string;
    primary: string;
    headerBg: string;
    sidebarBg: string;
    pageBg: string;
}

const themeStore = useThemeStore();

// 以点击位置为圆心做主题扩散动画
const selectTheme = (item: ThemeOption, event: MouseEvent) => {
    themeStore.setMode(item.name, { x: event.clientX, y: event.clientY });
};

const themes: ThemeOption[] = [
    {
        name: 'light',
        label: '日间',
        desc: '明亮清爽，适合白天使用',
        primary: '#409eff',
        headerBg: '#242f42',
        sidebarBg: '#324157',
        pageBg: '#eef0fc'
    },
    {
        name: 'dark',
        label: '夜间',
        desc: '深色低亮度，减少夜间刺眼',
        primary: '#409eff',
        headerBg: '#0b1220',
        sidebarBg: '#111827',
        pageBg: '#0f172a'
    }
];
</script>

<style scoped>
.theme-list {
    display: flex;
    justify-content: center;
    gap: 24px;
    margin-bottom: 20px;
}

.theme-item {
    padding: 30px;
    border: 1px solid var(--border-color-base);
    border-radius: 4px;
    text-align: center;
}

.preset-item {
    width: 200px;
    padding: 0;
    cursor: pointer;
    overflow: hidden;
    transition: transform 0.2s, box-shadow 0.2s;
}

.preset-item:hover {
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

.preset-item.active {
    border-color: var(--el-color-primary);
    box-shadow: 0 0 0 2px var(--el-color-primary-light-7);
}

.preset-preview {
    height: 110px;
    display: flex;
    flex-direction: column;
}

.preset-preview-header {
    height: 24px;
}

.preset-preview-body {
    flex: 1;
    display: flex;
}

.preset-preview-sidebar {
    width: 46px;
}

.preset-preview-content {
    flex: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
}

.preset-dot {
    width: 18px;
    height: 7px;
    border-radius: 3px;
}

.preset-name {
    padding: 10px 0 4px;
    font-size: 14px;
    font-weight: 600;
    color: var(--page-text-color);
}

.preset-desc {
    padding-bottom: 10px;
    font-size: 12px;
    color: var(--el-text-color-secondary);
}
</style>
