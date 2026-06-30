/**
 * Vite 构建配置。
 * 开发时通过 proxy 将 /api 转发到后端，避免跨域。
 */
import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue"; // Vue 单文件组件支持

export default defineConfig({
  plugins: [vue()], // 启用 Vue SFC 编译
  server: {
    port: 5173, // 前端 dev server 端口
    proxy: {
      // 前端请求 /api 会自动代理到后端，避免开发环境跨域问题。
      "/api": "http://localhost:3001" // 转发目标：Express 后端
    }
  }
});
