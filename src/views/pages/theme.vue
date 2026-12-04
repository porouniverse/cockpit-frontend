<template>
    <div>
        <el-card class="mgb20" shadow="hover">
            <template #header>
                <div class="content-title">系统主题</div>
            </template>
            <div class="preset-list">
                <div
                    v-for="item in presets"
                    :key="item.name"
                    class="theme-item preset-item"
                    :class="{ active: currentPreset === item.name }"
                    @click="setSystemTheme(item)"
                >
                    <div class="preset-preview">
                        <div class="preset-preview-header" :style="{ backgroundColor: item.headerBg }"></div>
                        <div class="preset-preview-body">
                            <div class="preset-preview-sidebar" :style="{ backgroundColor: item.sidebarBg }"></div>
                            <div class="preset-preview-content">
                                <span class="preset-dot" :style="{ backgroundColor: item.primary }"></span>
                                <span class="preset-dot" :style="{ backgroundColor: item.primary }"></span>
                            </div>
                        </div>
                    </div>
                    <div class="preset-name">{{ item.name }}</div>
                </div>
            </div>
            <div class="flex-center">
                <el-button @click="resetSystemTheme">重置主题</el-button>
            </div>
        </el-card>
        <el-card class="mgb20" shadow="hover">
            <template #header>
                <div class="content-title">Element-Plus主题</div>
            </template>
            <div class="theme-list mgb20">
                <div class="theme-item" v-for="theme in themes">
                    <el-button :type="theme.name">{{ theme.name }}</el-button>
                    <div class="theme-color">{{ theme.color }}</div>
                    <el-color-picker v-model="color[theme.name]" @change="changeColor(theme.name)" />
                </div>
            </div>
            <div class="flex-center">
                <el-button @click="resetTheme">重置主题</el-button>
            </div>
        </el-card>

        <el-row :gutter="50">
            <el-col :span="12">
                <el-card class="mgb20" shadow="hover">
                    <template #header>
                        <div class="content-title">头部主题</div>
                    </template>
                    <div class="theme-list mgb20">
                        <div class="theme-item">
                            <el-button :color="color.headerBgColor">背景颜色</el-button>
                            <div class="theme-color">{{ color.headerBgColor }}</div>
                            <el-color-picker v-model="color.headerBgColor"
                                @change="themeStore.setHeaderBgColor(color.headerBgColor)" />
                        </div>
                        <div class="theme-item">
                            <el-button :color="color.headerTextColor">文字颜色</el-button>
                            <div class="theme-color">{{ color.headerTextColor }}</div>
                            <el-color-picker v-model="color.headerTextColor"
                                @change="themeStore.setHeaderTextColor(color.headerTextColor)" />
                        </div>
                    </div>
                    <div class="flex-center">
                        <el-button @click="resetHeader">重置主题</el-button>
                    </div>
                </el-card>
            </el-col>

            <el-col :span="12">
                <el-card class="mgb20" shadow="hover">
                    <template #header>
                        <div class="content-title">菜单主题</div>
                    </template>
                    <div class="theme-list mgb20">
                        <div class="theme-item">
                            <el-button :color="sidebar.bgColor">背景颜色</el-button>
                            <div class="theme-color">{{ sidebar.bgColor }}</div>
                            <el-color-picker v-model="sidebarColor.bgColor"
                                @change="sidebar.setBgColor(sidebarColor.bgColor)" />
                        </div>
                        <div class="theme-item">
                            <el-button :color="sidebar.textColor">文字颜色</el-button>
                            <div class="theme-color">{{ sidebar.textColor }}</div>
                            <el-color-picker v-model="sidebarColor.textColor"
                                @change="sidebar.setTextColor(sidebarColor.textColor)" />
                        </div>
                    </div>
                    <div class="flex-center">
                        <el-button @click="resetSidebar">重置主题</el-button>
                    </div>
                </el-card>
            </el-col>
        </el-row>

    </div>
</template>

<script setup lang="ts">
import { useSidebarStore } from '@/store/sidebar';
import { useThemeStore } from '@/store/theme'
import { reactive, ref } from 'vue';
const themeStore = useThemeStore();
const sidebar = useSidebarStore();

const color = reactive({
    primary: localStorage.getItem('theme-primary') || '#409eff',
    success: localStorage.getItem('theme-success') || '#67c23a',
    warning: localStorage.getItem('theme-warning') || '#e6a23c',
    danger: localStorage.getItem('theme-danger') || '#f56c6c',
    info: localStorage.getItem('theme-info') || '#909399',
    headerBgColor: themeStore.headerBgColor,
    headerTextColor: themeStore.headerTextColor,
})
const sidebarColor = reactive({
    bgColor: sidebar.bgColor,
    textColor: sidebar.textColor
})
const themes = [
    {
        name: 'primary',
        color: themeStore.primary || color.primary
    },
    {
        name: 'success',
        color: themeStore.success || color.success
    },
    {
        name: 'warning',
        color: themeStore.warning || color.warning
    },
    {
        name: 'danger',
        color: themeStore.danger || color.danger
    },
    {
        name: 'info',
        color: themeStore.info || color.info
    }
]

const changeColor = (name: string) => {
    themeStore.setPropertyColor(color[name], name)
}

const resetTheme = () => {
    themeStore.resetTheme()
}
const resetHeader = () => {
    localStorage.removeItem('header-bg-color')
    localStorage.removeItem('header-text-color')
    location.reload()
}
const resetSidebar = () => {
    localStorage.removeItem('sidebar-bg-color')
    localStorage.removeItem('sidebar-text-color')
    location.reload()
}
interface ThemePreset {
    name: string;
    primary: string;
    headerBg: string;
    headerText: string;
    sidebarBg: string;
    sidebarText: string;
}

const presets: ThemePreset[] = [
    {
        name: '默认',
        primary: '#409eff',
        headerBg: '#242f42',
        headerText: '#ffffff',
        sidebarBg: '#324157',
        sidebarText: '#bfcbd9'
    },
    {
        name: '简约白',
        primary: '#409eff',
        headerBg: '#ffffff',
        headerText: '#303133',
        sidebarBg: '#ffffff',
        sidebarText: '#303133'
    },
    {
        name: '科技风',
        primary: '#0ea5e9',
        headerBg: '#0a1628',
        headerText: '#e6f7ff',
        sidebarBg: '#0d1f33',
        sidebarText: '#9db8d2'
    },
    {
        name: '暗黑金',
        primary: '#f0b429',
        headerBg: '#111111',
        headerText: '#f5f5f5',
        sidebarBg: '#1b1b1b',
        sidebarText: '#cfcfcf'
    },
    {
        name: '商务蓝',
        primary: '#2563eb',
        headerBg: '#1e3a8a',
        headerText: '#ffffff',
        sidebarBg: '#1e40af',
        sidebarText: '#dbeafe'
    },
    {
        name: '中国红',
        primary: '#e53935',
        headerBg: '#7f1d1d',
        headerText: '#ffffff',
        sidebarBg: '#991b1b',
        sidebarText: '#fee2e2'
    },
    {
        name: '清新绿',
        primary: '#10b981',
        headerBg: '#065f46',
        headerText: '#ffffff',
        sidebarBg: '#0f766e',
        sidebarText: '#d1fae5'
    },
    {
        name: '优雅紫',
        primary: '#8b5cf6',
        headerBg: '#3b0764',
        headerText: '#ffffff',
        sidebarBg: '#4c1d95',
        sidebarText: '#ede9fe'
    },
    {
        name: '莫兰迪',
        primary: '#8d99ae',
        headerBg: '#2b2d42',
        headerText: '#edf2f4',
        sidebarBg: '#3d405b',
        sidebarText: '#edf2f4'
    }
];

const currentPreset = ref(localStorage.getItem('system-preset') || '默认');

const setSystemTheme = (data: ThemePreset) => {
    themeStore.setPropertyColor(data.primary, 'primary');
    themeStore.setHeaderBgColor(data.headerBg);
    themeStore.setHeaderTextColor(data.headerText);
    sidebar.setBgColor(data.sidebarBg);
    sidebar.setTextColor(data.sidebarText);
    // 同步各颜色选择器的展示值
    color.headerBgColor = data.headerBg;
    color.headerTextColor = data.headerText;
    sidebarColor.bgColor = data.sidebarBg;
    sidebarColor.textColor = data.sidebarText;
    currentPreset.value = data.name;
    localStorage.setItem('system-preset', data.name);
};
const resetSystemTheme = () => {
    localStorage.removeItem('system-preset');
    resetTheme();
    resetHeader();
    resetSidebar();
};
</script>

<style scoped>
.theme-list {
    display: flex;
    justify-content: center;
}

.theme-item {
    margin-right: 20px;
    padding: 30px;
    border: 1px solid #dcdfe6;
    border-radius: 4px;
    text-align: center;
}

.theme-color {
    color: #787878;
    margin: 20px 0;
}

.preset-list {
    display: flex;
    flex-wrap: wrap;
    gap: 20px;
    margin-bottom: 20px;
}

.preset-item {
    width: 132px;
    margin-right: 0;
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
    height: 78px;
    display: flex;
    flex-direction: column;
}

.preset-preview-header {
    height: 20px;
}

.preset-preview-body {
    flex: 1;
    display: flex;
}

.preset-preview-sidebar {
    width: 34px;
}

.preset-preview-content {
    flex: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    background: #eef0fc;
}

.preset-dot {
    width: 16px;
    height: 6px;
    border-radius: 3px;
}

.preset-name {
    padding: 8px 0;
    font-size: 13px;
    color: #606266;
    text-align: center;
}
</style>
