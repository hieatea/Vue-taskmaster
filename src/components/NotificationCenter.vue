<template>
  <div class="notification-center">
    <div class="notification-header">
      <h3>通知中心</h3>
      <div class="notification-actions">
        <button class="action-btn" @click="markAllAsRead" :disabled="unreadCount === 0">
          全部已读
        </button>
        <button class="action-btn" @click="clearAll">清空</button>
      </div>
    </div>

    <div class="notification-list" v-if="notifications.length > 0">
      <div
        v-for="notification in sortedNotifications"
        :key="notification.id"
        class="notification-item"
        :class="{ unread: !notification.read }"
        @click="markAsRead(notification.id)"
      >
        <div class="notification-icon">
          <span :class="getIconClass(notification.type)">
            {{ getIcon(notification.type) }}
          </span>
        </div>
        <div class="notification-content">
          <div class="notification-title">
            {{ notification.title }}
          </div>
          <div class="notification-message">
            {{ notification.message }}
          </div>
          <div class="notification-time">
            {{ formatTime(notification.timestamp) }}
          </div>
        </div>
        <div class="notification-actions">
          <button
            class="close-btn"
            @click.stop="removeNotification(notification.id)"
            title="删除通知"
          >
            ×
          </button>
        </div>
      </div>
    </div>

    <div v-else class="empty-notifications">
      <div class="empty-icon">🔔</div>
      <p>没有新通知</p>
    </div>
  </div>
</template>

<script>
export default {
  name: "NotificationCenter",
  data() {
    return {
      notifications: [],
    };
  },
  computed: {
    sortedNotifications() {
      return [...this.notifications].sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
    },
    unreadCount() {
      return this.notifications.filter((n) => !n.read).length;
    },
  },
  created() {
    this.loadNotifications();
    this.scheduleNotifications();
  },
  methods: {
    loadNotifications() {
      const saved = localStorage.getItem("taskmaster-notifications");
      if (saved) {
        this.notifications = JSON.parse(saved);
      }
    },

    saveNotifications() {
      localStorage.setItem("taskmaster-notifications", JSON.stringify(this.notifications));
    },

    addNotification(type, title, message) {
      const notification = {
        id: Date.now().toString(),
        type,
        title,
        message,
        timestamp: new Date().toISOString(),
        read: false,
      };

      this.notifications.unshift(notification);
      this.saveNotifications();

      // 显示桌面通知（如果允许）
      if (Notification.permission === "granted") {
        new Notification(title, {
          body: message,
          icon: "/favicon.ico",
        });
      }
    },

    removeNotification(id) {
      this.notifications = this.notifications.filter((n) => n.id !== id);
      this.saveNotifications();
    },

    markAsRead(id) {
      const notification = this.notifications.find((n) => n.id === id);
      if (notification && !notification.read) {
        notification.read = true;
        this.saveNotifications();
      }
    },

    markAllAsRead() {
      this.notifications.forEach((n) => {
        n.read = true;
      });
      this.saveNotifications();
    },

    clearAll() {
      this.notifications = [];
      this.saveNotifications();
    },

    getIcon(type) {
      const icons = {
        success: "✅",
        error: "❌",
        warning: "⚠️",
        info: "ℹ️",
        deadline: "⏰",
        achievement: "🏆",
      };
      return icons[type] || "🔔";
    },

    getIconClass(type) {
      const classes = {
        success: "icon-success",
        error: "icon-error",
        warning: "icon-warning",
        info: "icon-info",
        deadline: "icon-deadline",
        achievement: "icon-achievement",
      };
      return classes[type] || "";
    },

    formatTime(timestamp) {
      const date = new Date(timestamp);
      const now = new Date();
      const diffMs = now - date;
      const diffMins = Math.floor(diffMs / 60000);
      const diffHours = Math.floor(diffMs / 3600000);
      const diffDays = Math.floor(diffMs / 86400000);

      if (diffMins < 1) return "刚刚";
      if (diffMins < 60) return `${diffMins}分钟前`;
      if (diffHours < 24) return `${diffHours}小时前`;
      if (diffDays < 7) return `${diffDays}天前`;

      return date.toLocaleDateString("zh-CN");
    },

    scheduleNotifications() {
      // 检查逾期任务
      this.checkOverdueTasks();

      // 每日提醒
      this.checkDailyReminder();

      // 每5分钟检查一次
      setInterval(() => {
        this.checkOverdueTasks();
      }, 5 * 60 * 1000);
    },

    checkOverdueTasks() {
      const tasks = JSON.parse(localStorage.getItem("vue-taskmaster-tasks") || "[]");
      const today = new Date().toISOString().split("T")[0];

      tasks.forEach((task) => {
        if (task.dueDate && task.dueDate < today && task.status !== "done") {
          const existing = this.notifications.find(
            (n) => n.type === "deadline" && n.message.includes(task.title)
          );

          if (!existing) {
            this.addNotification(
              "deadline",
              "任务逾期提醒",
              `任务 "${task.title}" 已逾期，请尽快处理！`
            );
          }
        }
      });
    },

    checkDailyReminder() {
      const lastReminder = localStorage.getItem("last-daily-reminder");
      const today = new Date().toISOString().split("T")[0];

      if (lastReminder !== today) {
        const tasks = JSON.parse(localStorage.getItem("vue-taskmaster-tasks") || "[]");
        const pendingTasks = tasks.filter((t) => t.status !== "done").length;

        if (pendingTasks > 0) {
          this.addNotification(
            "info",
            "每日任务提醒",
            `今天还有 ${pendingTasks} 个待办任务需要处理`
          );
        }

        localStorage.setItem("last-daily-reminder", today);
      }
    },
  },
};
</script>

<style scoped>
.notification-center {
  background: white;
  border-radius: 16px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
  width: 400px;
  max-height: 600px;
  display: flex;
  flex-direction: column;
}

.notification-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1.5rem;
  border-bottom: 2px solid #f3f4f6;
  background: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%);
  border-radius: 16px 16px 0 0;
}

.notification-header h3 {
  margin: 0;
  font-size: 1.25rem;
  color: #1f2937;
}

.notification-actions {
  display: flex;
  gap: 0.5rem;
}

.action-btn {
  padding: 0.5rem 1rem;
  background: white;
  border: 1px solid #e5e7eb;
  border-radius: 6px;
  font-size: 0.875rem;
  color: #4b5563;
  cursor: pointer;
  transition: all 0.2s;
}

.action-btn:hover:not(:disabled) {
  background: #f3f4f6;
  border-color: #d1d5db;
}

.action-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.notification-list {
  flex: 1;
  overflow-y: auto;
  padding: 1rem;
}

.notification-item {
  display: flex;
  align-items: flex-start;
  gap: 1rem;
  padding: 1rem;
  border-radius: 12px;
  margin-bottom: 0.75rem;
  cursor: pointer;
  transition: all 0.2s;
  background: #f9fafb;
  border: 1px solid transparent;
}

.notification-item:hover {
  background: #f3f4f6;
  border-color: #e5e7eb;
}

.notification-item.unread {
  background: #f0f9ff;
  border-color: #dbeafe;
}

.notification-item.unread:hover {
  background: #e0f2fe;
}

.notification-icon {
  flex-shrink: 0;
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  font-size: 1.25rem;
}

.icon-success {
  color: #10b981;
  background: #d1fae5;
}

.icon-error {
  color: #ef4444;
  background: #fee2e2;
}

.icon-warning {
  color: #f59e0b;
  background: #fef3c7;
}

.icon-info {
  color: #3b82f6;
  background: #dbeafe;
}

.icon-deadline {
  color: #ef4444;
  background: #fee2e2;
  animation: pulse 2s infinite;
}

.icon-achievement {
  color: #f59e0b;
  background: #fef3c7;
}

.notification-content {
  flex: 1;
  min-width: 0;
}

.notification-title {
  font-weight: 600;
  color: #1f2937;
  margin-bottom: 0.25rem;
  font-size: 0.95rem;
}

.notification-item.unread .notification-title {
  font-weight: 700;
}

.notification-message {
  color: #6b7280;
  font-size: 0.875rem;
  line-height: 1.4;
  margin-bottom: 0.5rem;
}

.notification-time {
  font-size: 0.75rem;
  color: #9ca3af;
}

.notification-actions {
  flex-shrink: 0;
}

.close-btn {
  width: 24px;
  height: 24px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: none;
  border: none;
  color: #9ca3af;
  cursor: pointer;
  font-size: 1.25rem;
  transition: all 0.2s;
}

.close-btn:hover {
  background: #e5e7eb;
  color: #374151;
}

.empty-notifications {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 3rem;
  color: #9ca3af;
}

.empty-icon {
  font-size: 3rem;
  margin-bottom: 1rem;
  opacity: 0.5;
}

.empty-notifications p {
  font-size: 0.875rem;
}

@media (max-width: 640px) {
  .notification-center {
    width: 100%;
    height: 100%;
    border-radius: 0;
    max-height: none;
  }
}
</style>
