/**
 * 前端应用入口。
 * 创建 Vue 根实例并挂载到 #app。
 */
import { createApp } from "vue"; // Vue 3 应用工厂
import App from "./App.vue"; // 根组件
import "./styles.css"; // 全局样式

createApp(App).mount("#app"); // 挂载到 index.html 中的 #app 节点
