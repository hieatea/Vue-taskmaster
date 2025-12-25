<template>
  <div id="app">
    <header class="app-header">
      <div class="header-container">
        <!-- Logo区域 -->
        <router-link to="/" class="logo-area" @click="closeMobileMenu">
          <div class="logo-icon">
            <svg
              width="32"
              height="32"
              viewBox="0 0 32 32"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M16 28C22.6274 28 28 22.6274 28 16C28 9.37258 22.6274 4 16 4C9.37258 4 4 9.37258 4 16C4 22.6274 9.37258 28 16 28Z"
                fill="url(#paint0_linear)"
                stroke="white"
                stroke-width="2"
              />
              <path d="M12 11H20" stroke="white" stroke-width="2" stroke-linecap="round" />
              <path d="M12 16H20" stroke="white" stroke-width="2" stroke-linecap="round" />
              <path d="M12 21H16" stroke="white" stroke-width="2" stroke-linecap="round" />
              <defs>
                <linearGradient
                  id="paint0_linear"
                  x1="4"
                  y1="16"
                  x2="28"
                  y2="16"
                  gradientUnits="userSpaceOnUse"
                >
                  <stop stop-color="#667EEA" />
                  <stop offset="1" stop-color="#764BA2" />
                </linearGradient>
              </defs>
            </svg>
          </div>
          <div class="logo-text">
            <h1 class="logo-title">Vue TaskMaster</h1>
            <p class="logo-subtitle">智能任务管理系统</p>
          </div>
        </router-link>

        <!-- 主导航 -->
        <nav class="main-nav" :class="{ 'mobile-open': mobileMenuOpen }">
          <div class="nav-items">
            <router-link
              to="/"
              class="nav-item"
              :class="{ active: $route.path === '/' }"
              @click="closeMobileMenu"
            >
              <div class="nav-item-content">
                <span class="nav-icon">🏠</span>
                <span class="nav-text">首页</span>
              </div>
              <div class="nav-indicator"></div>
            </router-link>

            <router-link
              to="/tasks"
              class="nav-item"
              :class="{ active: $route.path === '/tasks' }"
              @click="closeMobileMenu"
            >
              <div class="nav-item-content">
                <span class="nav-icon">📋</span>
                <span class="nav-text">任务管理</span>
              </div>
              <div class="nav-indicator"></div>
            </router-link>

            <router-link
              to="/stats"
              class="nav-item"
              :class="{ active: $route.path === '/stats' }"
              @click="closeMobileMenu"
            >
              <div class="nav-item-content">
                <span class="nav-icon">📊</span>
                <span class="nav-text">数据统计</span>
              </div>
              <div class="nav-indicator"></div>
            </router-link>

            <router-link
              to="/about"
              class="nav-item"
              :class="{ active: $route.path === '/about' }"
              @click="closeMobileMenu"
            >
              <div class="nav-item-content">
                <span class="nav-icon">ℹ️</span>
                <span class="nav-text">关于</span>
              </div>
              <div class="nav-indicator"></div>
            </router-link>

            <router-link
              to="/settings"
              class="nav-item"
              :class="{ active: $route.path === '/settings' }"
              @click="closeMobileMenu"
            >
              <div class="nav-item-content">
                <span class="nav-icon">⚙️</span>
                <span class="nav-text">设置</span>
              </div>
              <div class="nav-indicator"></div>
            </router-link>
          </div>

          <!-- 用户区域 -->
          <div class="user-section">
            <div class="task-stats">
              <div class="stat-item">
                <span class="stat-icon">📋</span>
                <span class="stat-number">{{ userStats.total }}</span>
              </div>
              <div class="stat-item">
                <span class="stat-icon">✅</span>
                <span class="stat-number">{{ userStats.completed }}</span>
              </div>
            </div>
            <div class="user-profile" @click="toggleUserMenu">
              <div class="avatar">
                <span class="avatar-text">{{ userInitials }}</span>
              </div>
              <div class="user-info">
                <span class="user-name">{{ userName }}</span>
                <span class="user-status">在线</span>
              </div>
              <div class="user-menu" v-if="showUserMenu" @click.stop>
                <div class="menu-header">
                  <div class="menu-avatar">
                    <span class="menu-avatar-text">{{ userInitials }}</span>
                  </div>
                  <div class="menu-user-info">
                    <div class="menu-user-name">{{ userName }}</div>
                    <div class="menu-user-email">{{ userEmail }}</div>
                  </div>
                </div>
                <div class="menu-divider"></div>
                <router-link to="/profile" class="menu-item" @click="showUserMenu = false">
                  <span class="menu-icon">👤</span>
                  <span>个人资料</span>
                </router-link>
                <router-link to="/settings" class="menu-item" @click="showUserMenu = false">
                  <span class="menu-icon">⚙️</span>
                  <span>系统设置</span>
                </router-link>
                <div class="menu-divider"></div>
                <div class="menu-item logout" @click="handleLogout">
                  <span class="menu-icon">🚪</span>
                  <span>退出登录</span>
                </div>
              </div>
            </div>
          </div>
        </nav>

        <!-- 移动端菜单按钮 -->
        <button class="mobile-menu-btn" @click="toggleMobileMenu">
          <div class="hamburger" :class="{ open: mobileMenuOpen }">
            <span></span>
            <span></span>
            <span></span>
          </div>
        </button>
      </div>
    </header>

    <main class="app-main">
      <router-view />
    </main>

    <!-- 返回顶部按钮 -->
    <button class="back-to-top" :class="{ visible: showBackToTop }" @click="scrollToTop">
      <svg
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M12 4L12 20M12 4L6 10M12 4L18 10"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
      </svg>
    </button>
  </div>
</template>

<script>
import { loadTasksFromStorage } from "@/utils/storage";

export default {
  name: "App",
  data() {
    return {
      mobileMenuOpen: false,
      showUserMenu: false,
      showBackToTop: false,
      userStats: {
        total: 0,
        completed: 0,
      },
      userProfile: {
        name: "用户",
        email: "user@example.com",
      },
    };
  },
  computed: {
    userInitials() {
      return this.userProfile.name.charAt(0).toUpperCase();
    },
    userName() {
      return this.userProfile.name;
    },
    userEmail() {
      return this.userProfile.email;
    },
  },
  mounted() {
    this.loadUserStats();
    window.addEventListener("scroll", this.handleScroll);
    document.addEventListener("click", this.handleClickOutside);

    // 加载用户设置
    this.loadUserProfile();
  },
  beforeUnmount() {
    window.removeEventListener("scroll", this.handleScroll);
    document.removeEventListener("click", this.handleClickOutside);
  },
  methods: {
    toggleMobileMenu() {
      this.mobileMenuOpen = !this.mobileMenuOpen;
    },
    closeMobileMenu() {
      this.mobileMenuOpen = false;
    },
    toggleUserMenu(e) {
      e.stopPropagation();
      this.showUserMenu = !this.showUserMenu;
    },
    handleClickOutside(event) {
      if (!event.target.closest(".user-profile") && !event.target.closest(".user-menu")) {
        this.showUserMenu = false;
      }
    },
    handleScroll() {
      this.showBackToTop = window.scrollY > 300;
    },
    scrollToTop() {
      window.scrollTo({
        top: 0,
        behavior: "smooth",
      });
    },
    loadUserStats() {
      const tasks = loadTasksFromStorage();
      this.userStats.total = tasks.length;
      this.userStats.completed = tasks.filter((task) => task.status === "done").length;
    },
    loadUserProfile() {
      const savedProfile = localStorage.getItem("vue-taskmaster-user-profile");
      if (savedProfile) {
        this.userProfile = JSON.parse(savedProfile);
      }
    },
    handleLogout() {
      // 这里可以添加登出逻辑
      this.showUserMenu = false;
      this.$router.push("/");
    },
  },
};
</script>

<style scoped>
/* 全局变量更新 */
:root {
  --primary-gradient: linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%);
  --header-bg: linear-gradient(135deg, #1e1b4b 0%, #312e81 100%);
  --text-on-dark: rgba(255, 255, 255, 0.95);
  --text-on-dark-secondary: rgba(255, 255, 255, 0.7);
  --nav-item-bg-hover: rgba(255, 255, 255, 0.15);
  --nav-item-bg-active: rgba(255, 255, 255, 0.2);
  --shadow-header: 0 4px 20px rgba(0, 0, 0, 0.2);
}

/* 头部样式优化 */
.app-header {
  background: var(--header-bg);
  color: var(--text-on-dark);
  box-shadow: var(--shadow-header);
  position: sticky;
  top: 0;
  z-index: 1000;
  backdrop-filter: blur(10px);
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}

.header-container {
  max-width: 1400px;
  margin: 0 auto;
  padding: 0 2rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
  height: 70px;
}

/* Logo区域优化 */
.logo-area {
  display: flex;
  align-items: center;
  gap: 1rem;
  text-decoration: none;
  color: inherit;
  transition: opacity 0.2s;
}

.logo-area:hover {
  opacity: 0.9;
}

.logo-icon {
  width: 48px;
  height: 48px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 12px;
  border: 1px solid rgba(255, 255, 255, 0.2);
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.logo-icon:hover {
  transform: rotate(15deg) scale(1.05);
  background: rgba(255, 255, 255, 0.15);
}

.logo-text {
  display: flex;
  flex-direction: column;
}

.logo-title {
  font-size: 1.5rem;
  font-weight: 700;
  margin: 0;
  background: linear-gradient(to right, #ffffff, #c7d2fe);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  text-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
}

.logo-subtitle {
  font-size: 0.75rem;
  opacity: 0.9;
  margin: 0;
  font-weight: 400;
  color: rgba(255, 255, 255, 0.8);
}

/* 主导航优化 */
.main-nav {
  display: flex;
  align-items: center;
  gap: 2rem;
  flex: 1;
  justify-content: space-between;
  margin-left: 3rem;
}

.nav-items {
  display: flex;
  gap: 0.5rem;
}

.nav-item {
  display: flex;
  flex-direction: column;
  position: relative;
  text-decoration: none;
  border-radius: 10px;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  overflow: hidden;
  padding: 0.5rem 1rem;
  min-width: 80px;
}

.nav-item-content {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  color: var(--text-on-dark-secondary);
  transition: all 0.3s;
}

.nav-icon {
  font-size: 1.25rem;
  transition: transform 0.3s;
}

.nav-text {
  font-weight: 500;
  font-size: 0.95rem;
  white-space: nowrap;
  transition: color 0.3s;
}

/* 导航项悬停效果 */
.nav-item:hover {
  background: var(--nav-item-bg-hover);
}

.nav-item:hover .nav-item-content {
  color: var(--text-on-dark);
}

.nav-item:hover .nav-icon {
  transform: scale(1.1);
}

/* 活动状态优化 */
.nav-item.active {
  background: var(--nav-item-bg-active);
}

.nav-item.active .nav-item-content {
  color: white;
}

.nav-item.active .nav-indicator {
  transform: translateX(0);
  opacity: 1;
}

.nav-indicator {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  height: 3px;
  background: linear-gradient(90deg, #60a5fa, #8b5cf6);
  transform: translateX(-100%);
  transition: transform 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  opacity: 0;
  border-radius: 0 0 3px 3px;
}

/* 用户区域优化 */
.user-section {
  display: flex;
  align-items: center;
  gap: 1.5rem;
}

.task-stats {
  display: flex;
  gap: 1rem;
  background: rgba(255, 255, 255, 0.1);
  padding: 0.5rem 1rem;
  border-radius: 20px;
  backdrop-filter: blur(5px);
  border: 1px solid rgba(255, 255, 255, 0.1);
}

.stat-item {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.875rem;
  color: rgba(255, 255, 255, 0.9);
}

.stat-icon {
  font-size: 1rem;
  opacity: 0.8;
}

.stat-number {
  font-weight: 600;
  color: white;
}

.user-profile {
  position: relative;
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.25rem 0.75rem;
  border-radius: 20px;
  background: rgba(255, 255, 255, 0.1);
  cursor: pointer;
  transition: all 0.3s;
  border: 1px solid rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(5px);
}

.user-profile:hover {
  background: rgba(255, 255, 255, 0.15);
  transform: translateY(-1px);
}

.avatar {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: linear-gradient(135deg, #60a5fa, #8b5cf6);
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 600;
  color: white;
  font-size: 1rem;
}

.user-info {
  display: flex;
  flex-direction: column;
}

.user-name {
  font-size: 0.875rem;
  font-weight: 600;
  color: white;
  white-space: nowrap;
}

.user-status {
  font-size: 0.75rem;
  color: rgba(255, 255, 255, 0.7);
}

/* 用户菜单优化 */
.user-menu {
  position: absolute;
  top: calc(100% + 10px);
  right: 0;
  background: white;
  border-radius: 12px;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.15);
  min-width: 240px;
  z-index: 1001;
  animation: slideDown 0.2s ease;
  overflow: hidden;
}

.user-menu::before {
  content: "";
  position: absolute;
  top: -6px;
  right: 20px;
  width: 12px;
  height: 12px;
  background: white;
  transform: rotate(45deg);
  box-shadow: -2px -2px 5px rgba(0, 0, 0, 0.05);
}

.menu-header {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 1.25rem;
  background: linear-gradient(135deg, #f8fafc, #f1f5f9);
  border-bottom: 1px solid #e5e7eb;
}

.menu-avatar {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  background: linear-gradient(135deg, #60a5fa, #8b5cf6);
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 600;
  color: white;
  font-size: 1.25rem;
}

.menu-user-info {
  flex: 1;
  min-width: 0;
}

.menu-user-name {
  font-weight: 600;
  color: #1f2937;
  font-size: 0.95rem;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.menu-user-email {
  font-size: 0.8rem;
  color: #6b7280;
  margin-top: 0.125rem;
}

.menu-divider {
  height: 1px;
  background: #e5e7eb;
  margin: 0.5rem 0;
}

.menu-item {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.875rem 1.25rem;
  color: #374151;
  text-decoration: none;
  transition: all 0.2s;
  font-size: 0.9rem;
}

.menu-item:hover {
  background: #f3f4f6;
  color: #1f2937;
}

.menu-item.logout {
  color: #ef4444;
}

.menu-item.logout:hover {
  background: #fee2e2;
}

.menu-icon {
  font-size: 1.125rem;
  width: 20px;
  text-align: center;
}

/* 移动端菜单按钮优化 */
.mobile-menu-btn {
  display: none;
  background: none;
  border: none;
  cursor: pointer;
  padding: 0.5rem;
  z-index: 1002;
}

.hamburger {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  width: 24px;
  height: 18px;
  transition: all 0.3s;
}

.hamburger span {
  display: block;
  width: 100%;
  height: 2px;
  background: white;
  border-radius: 2px;
  transition: all 0.3s;
}

.hamburger.open span:nth-child(1) {
  transform: rotate(45deg) translate(6px, 6px);
}

.hamburger.open span:nth-child(2) {
  opacity: 0;
}

.hamburger.open span:nth-child(3) {
  transform: rotate(-45deg) translate(6px, -6px);
}

/* 主内容区域 */
.app-main {
  flex: 1;
  padding: 2rem;
  max-width: 1400px;
  margin: 0 auto;
  width: 100%;
}

/* 返回顶部按钮优化 */
.back-to-top {
  position: fixed;
  bottom: 2rem;
  right: 2rem;
  width: 50px;
  height: 50px;
  border-radius: 50%;
  background: linear-gradient(135deg, #4f46e5, #7c3aed);
  color: white;
  border: none;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 4px 20px rgba(79, 70, 229, 0.3);
  transition: all 0.3s;
  opacity: 0;
  transform: translateY(20px);
  z-index: 999;
}

.back-to-top.visible {
  opacity: 1;
  transform: translateY(0);
}

.back-to-top:hover {
  transform: translateY(-5px);
  box-shadow: 0 8px 30px rgba(79, 70, 229, 0.4);
}

/* 响应式设计 */
@media (max-width: 1024px) {
  .header-container {
    padding: 0 1.5rem;
  }

  .main-nav {
    margin-left: 2rem;
  }

  .nav-items {
    gap: 0.25rem;
  }
}

@media (max-width: 768px) {
  .header-container {
    padding: 0 1rem;
  }

  .main-nav {
    position: fixed;
    top: 70px;
    left: 0;
    right: 0;
    background: var(--header-bg);
    flex-direction: column;
    padding: 1.5rem;
    margin-left: 0;
    box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2);
    transform: translateY(-100%);
    opacity: 0;
    visibility: hidden;
    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    gap: 1rem;
    backdrop-filter: blur(20px);
    border-top: 1px solid rgba(255, 255, 255, 0.1);
  }

  .main-nav.mobile-open {
    transform: translateY(0);
    opacity: 1;
    visibility: visible;
  }

  .nav-items {
    flex-direction: column;
    width: 100%;
    gap: 0.5rem;
  }

  .nav-item {
    padding: 1rem;
    justify-content: center;
  }

  .nav-item-content {
    justify-content: center;
  }

  .user-section {
    flex-direction: column;
    width: 100%;
    gap: 1rem;
    padding-top: 1rem;
    border-top: 1px solid rgba(255, 255, 255, 0.1);
  }

  .task-stats {
    width: 100%;
    justify-content: center;
  }

  .user-profile {
    width: 100%;
    justify-content: center;
  }

  .mobile-menu-btn {
    display: block;
  }

  .logo-title {
    font-size: 1.25rem;
  }

  .logo-subtitle {
    font-size: 0.7rem;
  }

  .app-main {
    padding: 1rem;
  }

  .back-to-top {
    width: 45px;
    height: 45px;
    bottom: 1rem;
    right: 1rem;
  }

  .user-menu {
    position: fixed;
    top: auto;
    bottom: 0;
    left: 0;
    right: 0;
    border-radius: 20px 20px 0 0;
    max-width: none;
    animation: slideUp 0.3s ease;
  }

  .user-menu::before {
    display: none;
  }
}

@media (max-width: 480px) {
  .header-container {
    padding: 0 0.75rem;
  }

  .logo-icon {
    width: 40px;
    height: 40px;
  }

  .nav-text {
    font-size: 0.9rem;
  }

  .user-name {
    font-size: 0.8rem;
  }

  .back-to-top {
    width: 40px;
    height: 40px;
  }
}

/* 动画 */
@keyframes slideDown {
  from {
    opacity: 0;
    transform: translateY(-10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes slideUp {
  from {
    transform: translateY(100%);
  }
  to {
    transform: translateY(0);
  }
}
</style>

<style>
/* 全局滚动条样式 */
::-webkit-scrollbar {
  width: 10px;
}

::-webkit-scrollbar-track {
  background: #f1f1f1;
  border-radius: 5px;
}

::-webkit-scrollbar-thumb {
  background: linear-gradient(135deg, #4f46e5, #7c3aed);
  border-radius: 5px;
}

::-webkit-scrollbar-thumb:hover {
  background: linear-gradient(135deg, #4338ca, #6d28d9);
}

/* 路由切换效果 */
.page-enter-active,
.page-leave-active {
  transition: opacity 0.3s, transform 0.3s;
}

.page-enter-from {
  opacity: 0;
  transform: translateY(10px);
}

.page-leave-to {
  opacity: 0;
  transform: translateY(-10px);
}
</style>
