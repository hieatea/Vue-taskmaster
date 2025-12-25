<template>
  <div class="tasks-view">
    <div class="tasks-header">
      <div class="header-left">
        <h2>任务管理</h2>
        <div class="header-stats">
          <div class="stat-card">
            <div class="stat-value">{{ stats.total }}</div>
            <div class="stat-label">总任务</div>
          </div>
          <div class="stat-card">
            <div class="stat-value">{{ stats.todo }}</div>
            <div class="stat-label">待办</div>
          </div>
          <div class="stat-card">
            <div class="stat-value">{{ stats.inProgress }}</div>
            <div class="stat-label">进行中</div>
          </div>
          <div class="stat-card">
            <div class="stat-value">{{ stats.done }}</div>
            <div class="stat-label">已完成</div>
          </div>
        </div>
      </div>

      <div class="header-actions">
        <button @click="showAddTask = true" class="add-task-btn">＋ 添加任务</button>
      </div>
    </div>

    <TaskList
      :tasks="tasks"
      @edit="handleEditTask"
      @delete="handleDeleteTask"
      @update="handleUpdateTask"
      @add-task="showAddTask = true"
    />

    <TaskForm
      :visible="showAddTask"
      :task="editingTask"
      @close="closeTaskForm"
      @save="handleSaveTask"
    />

    <!-- 删除确认对话框 -->
    <div v-if="showDeleteConfirm" class="modal-overlay" @click="closeDeleteConfirm">
      <div class="modal-content" @click.stop>
        <h3>确认删除</h3>
        <p>确定要删除这个任务吗？此操作无法撤销。</p>
        <div class="modal-actions">
          <button class="btn-secondary" @click="closeDeleteConfirm">取消</button>
          <button class="btn-danger" @click="confirmDeleteTask">删除</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import TaskList from "@/components/TaskList.vue";
import TaskForm from "@/components/TaskForm.vue";
import { loadTasksFromStorage, saveTasksToStorage, getTasksStats } from "@/utils/storage";

export default {
  name: "TasksView",
  components: {
    TaskList,
    TaskForm,
  },
  data() {
    return {
      tasks: [],
      showAddTask: false,
      editingTask: null,
      showDeleteConfirm: false,
      taskToDelete: null,
    };
  },
  computed: {
    stats() {
      return getTasksStats(this.tasks);
    },
  },
  created() {
    this.loadTasks();
  },
  methods: {
    loadTasks() {
      this.tasks = loadTasksFromStorage();
    },

    saveTasks() {
      saveTasksToStorage(this.tasks);
    },

    closeTaskForm() {
      this.showAddTask = false;
      this.editingTask = null;
    },

    handleSaveTask(taskData) {
      if (this.editingTask) {
        // 更新现有任务
        const index = this.tasks.findIndex((t) => t.id === taskData.id);
        if (index !== -1) {
          this.tasks[index] = taskData;
          this.showToast("任务更新成功", "success");
        }
      } else {
        // 添加新任务
        this.tasks.unshift(taskData);
        this.showToast("任务添加成功", "success");
      }

      this.saveTasks();
      this.closeTaskForm();
    },

    handleEditTask(task) {
      this.editingTask = { ...task };
      this.showAddTask = true;
    },

    handleDeleteTask(taskId) {
      this.taskToDelete = taskId;
      this.showDeleteConfirm = true;
    },

    confirmDeleteTask() {
      const index = this.tasks.findIndex((t) => t.id === this.taskToDelete);
      if (index !== -1) {
        this.tasks.splice(index, 1);
        this.showToast("任务已删除", "success");
        this.saveTasks();
      }
      this.closeDeleteConfirm();
    },

    closeDeleteConfirm() {
      this.showDeleteConfirm = false;
      this.taskToDelete = null;
    },

    handleUpdateTask(updatedTask) {
      const index = this.tasks.findIndex((t) => t.id === updatedTask.id);
      if (index !== -1) {
        this.tasks[index] = updatedTask;
        this.saveTasks();

        const statusTexts = {
          todo: "待办",
          "in-progress": "进行中",
          done: "已完成",
        };
        this.showToast(`任务已标记为${statusTexts[updatedTask.status]}`, "info");
      }
    },

    showToast(message, type = "info") {
      // 创建Toast元素
      const toast = document.createElement("div");
      toast.className = `toast toast-${type}`;
      toast.textContent = message;

      // 添加到页面
      document.body.appendChild(toast);

      // 显示动画
      setTimeout(() => {
        toast.classList.add("show");
      }, 10);

      // 3秒后移除
      setTimeout(() => {
        toast.classList.remove("show");
        setTimeout(() => {
          document.body.removeChild(toast);
        }, 300);
      }, 3000);
    },
  },
};
</script>

<style scoped>
.tasks-view {
  padding: 1rem;
}

.tasks-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 2rem;
  flex-wrap: wrap;
  gap: 1.5rem;
}

.header-left {
  flex: 1;
  min-width: 300px;
}

.header-left h2 {
  margin-bottom: 1rem;
  color: #1f2937;
  font-size: 1.75rem;
}

.header-stats {
  display: flex;
  gap: 1rem;
  flex-wrap: wrap;
}

.stat-card {
  background: white;
  padding: 0.75rem 1rem;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  min-width: 80px;
  text-align: center;
}

.stat-value {
  font-size: 1.5rem;
  font-weight: bold;
  color: #667eea;
  margin-bottom: 0.25rem;
}

.stat-label {
  font-size: 0.75rem;
  color: #6b7280;
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.header-actions {
  display: flex;
  gap: 1rem;
  align-items: flex-start;
}

.add-task-btn {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border: none;
  padding: 0.875rem 1.75rem;
  border-radius: 8px;
  cursor: pointer;
  font-weight: 600;
  font-size: 0.875rem;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  transition: transform 0.3s, box-shadow 0.3s;
  white-space: nowrap;
}

.add-task-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 20px rgba(102, 126, 234, 0.3);
}

/* 删除确认对话框样式 */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  animation: fadeIn 0.3s ease;
}

.modal-content {
  background: white;
  border-radius: 12px;
  padding: 2rem;
  width: 90%;
  max-width: 400px;
  animation: slideIn 0.3s ease;
}

.modal-content h3 {
  margin: 0 0 1rem 0;
  color: #1f2937;
}

.modal-content p {
  color: #6b7280;
  margin-bottom: 2rem;
  line-height: 1.5;
}

.modal-actions {
  display: flex;
  justify-content: flex-end;
  gap: 1rem;
}

.btn-secondary {
  padding: 0.75rem 1.5rem;
  background: white;
  border: 1px solid #d1d5db;
  color: #374151;
  border-radius: 6px;
  cursor: pointer;
  font-weight: 500;
  transition: background-color 0.2s;
}

.btn-secondary:hover {
  background-color: #f9fafb;
}

.btn-danger {
  padding: 0.75rem 1.5rem;
  background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%);
  color: white;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  font-weight: 500;
  transition: transform 0.2s, box-shadow 0.2s;
}

.btn-danger:hover {
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(239, 68, 68, 0.3);
}

/* Toast样式 */
.toast {
  position: fixed;
  bottom: 2rem;
  right: 2rem;
  padding: 1rem 1.5rem;
  border-radius: 8px;
  color: white;
  font-weight: 500;
  z-index: 1001;
  opacity: 0;
  transform: translateY(20px);
  transition: opacity 0.3s, transform 0.3s;
  max-width: 300px;
}

.toast.show {
  opacity: 1;
  transform: translateY(0);
}

.toast-success {
  background: linear-gradient(135deg, #10b981 0%, #059669 100%);
}

.toast-info {
  background: linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%);
}

.toast-error {
  background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%);
}

@keyframes fadeIn {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

@keyframes slideIn {
  from {
    transform: translateY(-20px);
    opacity: 0;
  }
  to {
    transform: translateY(0);
    opacity: 1;
  }
}

@media (max-width: 768px) {
  .tasks-header {
    flex-direction: column;
  }

  .header-actions {
    width: 100%;
    justify-content: flex-start;
  }

  .stat-card {
    flex: 1;
    min-width: calc(25% - 0.75rem);
  }
}

@media (max-width: 640px) {
  .tasks-view {
    padding: 0.5rem;
  }

  .header-stats {
    gap: 0.5rem;
  }

  .stat-card {
    min-width: calc(50% - 0.5rem);
  }
}
</style>
