import { createApp } from "vue";
import App from "./App.vue";
import router from "./router";

// 引入全局样式
import "@/assets/css/global.css";
import "@/assets/css/animations.css";

// 初始化用户设置
import { initTheme } from "@/utils/userSettings";

const app = createApp(App);

app.use(router);

// 初始化主题
initTheme();

// 添加全局错误处理
app.config.errorHandler = (err, vm, info) => {
  console.error("Vue error:", err);
  console.error("Component:", vm);
  console.error("Info:", info);
};

// 添加性能监控
if (process.env.NODE_ENV === "development") {
  app.config.performance = true;
}

app.mount("#app");
