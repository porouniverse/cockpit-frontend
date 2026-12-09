// i18n 使用示例模块：一个文件同时存中英文
// 新建模块时复制这个文件的形状，改 key 即可
export default {
  "zh-CN": {
    cardTitle: "i18n 示例卡片",
    title: "多语言示例",
    desc: "这段文字来自 locales/demo.ts 的中文部分，切换语言会实时更新",
    username: "用户名",
    usernamePlaceholder: "请输入用户名",
    submit: "打个招呼",
    switch: "Switch to English",
    success: "你好，{name}！",
    total: "共 {n} 条记录",
  },
  en: {
    cardTitle: "i18n Demo Card",
    title: "i18n Example",
    desc: "This copy lives in the English section of locales/demo.ts and updates instantly when switching",
    username: "Username",
    usernamePlaceholder: "Enter your username",
    submit: "Say hello",
    switch: "切换为中文",
    success: "Hello, {name}!",
    total: "{n} records in total",
  },
};
