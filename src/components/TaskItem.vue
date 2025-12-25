<template>
  <div
    class="task-item"
    :class="{
      done: task.status === 'done',
      'high-priority': task.priority === 'high',
      selected: isSelected,
    }"
    @click="$emit('select', task.id)"
  >
    <div class="task-checkbox" @click.stop="toggleStatus">
      <div class="checkbox" :class="{ checked: task.status === 'done' }">
        <span v-if="task.status === 'done'" class="checkmark">✓</span>
      </div>
    </div>

    <div class="task-content">
      <div class="task-header">
        <h4 class="task-title">{{ task.title }}</h4>
        <span class="priority-badge" :style="{ backgroundColor: getPriorityColor(task.priority) }">
          {{ getPriorityText(task.priority) }}
        </span>
      </div>

      <p v-if="task.description" class="task-description">
        {{ task.description }}
      </p>

      <div class="task-meta">
        <div class="meta-item" v-if="task.dueDate">
          <span class="meta-icon">📅</span>
          <span class="meta-text">{{ formatDate(task.dueDate) }}</span>
          <span v-if="isOverdue" class="overdue-badge">逾期</span>
        </div>

        <div class="meta-item">
          <span class="meta-icon">🕒</span>
          <span class="meta-text">{{ formatTime(task.updatedAt) }}</span>
        </div>

        <div class="meta-item">
          <span class="status-badge" :style="{ backgroundColor: getStatusColor(task.status) }">
            {{ getStatusText(task.status) }}
          </span>
        </div>
      </div>
    </div>

    <div class="task-actions">
      <button
        class="action-btn"
        :class="{ active: task.status === 'in-progress' }"
        @click.stop="markInProgress"
        title="标记为进行中"
      >
        🔄
      </button>
      <button class="action-btn" @click.stop="$emit('edit', task)" title="编辑任务">✏️</button>
      <button class="action-btn delete" @click.stop="$emit('delete', task.id)" title="删除任务">
        🗑️
      </button>
    </div>
  </div>
</template>

<script>
import {
  getPriorityColor,
  getPriorityText,
  getStatusColor,
  getStatusText,
  TaskStatus,
} from "@/utils/taskModel";

export default {
  name: "TaskItem",
  props: {
    task: {
      type: Object,
      required: true,
    },
    isSelected: {
      type: Boolean,
      default: false,
    },
  },
  emits: ["select", "edit", "delete", "update"],
  computed: {
    isOverdue() {
      if (!this.task.dueDate || this.task.status === "done") return false;
      const today = new Date().toISOString().split("T")[0];
      return this.task.dueDate < today;
    },
  },
  methods: {
    getPriorityColor,
    getPriorityText,
    getStatusColor,
    getStatusText,

    formatDate(dateString) {
      const date = new Date(dateString);
      const now = new Date();
      const yesterday = new Date(now);
      yesterday.setDate(yesterday.getDate() - 1);
      const tomorrow = new Date(now);
      tomorrow.setDate(tomorrow.getDate() + 1);

      const dateStr = date.toISOString().split("T")[0];
      const nowStr = now.toISOString().split("T")[0];
      const yesterdayStr = yesterday.toISOString().split("T")[0];
      const tomorrowStr = tomorrow.toISOString().split("T")[0];

      if (dateStr === nowStr) return "今天";
      if (dateStr === yesterdayStr) return "昨天";
      if (dateStr === tomorrowStr) return "明天";

      return `${date.getMonth() + 1}月${date.getDate()}日`;
    },

    formatTime(dateString) {
      const date = new Date(dateString);
      const now = new Date();
      const diffMs = now - date;
      const diffMins = Math.floor(diffMs / 60000);
      const diffHours = Math.floor(diffMs / 3600000);
      const diffDays = Math.floor(diffMs / 86400000);

      if (diffMins < 1) return "刚刚";
      if (diffMins < 60) return `${diffMins}分钟前`;
      if (diffHours < 24) return `${diffHours}小时前`;
      if (diffDays < 7) return `${diffDays}天前`;

      return `${date.getMonth() + 1}月${date.getDate()}日`;
    },

    toggleStatus() {
      const newStatus = this.task.status === "done" ? TaskStatus.TODO : TaskStatus.DONE;
      const updatedTask = {
        ...this.task,
        status: newStatus,
        updatedAt: new Date().toISOString(),
        completedAt: newStatus === "done" ? new Date().toISOString() : null,
      };
      this.$emit("update", updatedTask);
    },

    markInProgress() {
      if (this.task.status !== TaskStatus.IN_PROGRESS) {
        const updatedTask = {
          ...this.task,
          status: TaskStatus.IN_PROGRESS,
          updatedAt: new Date().toISOString(),
        };
        this.$emit("update", updatedTask);
      }
    },
  },
};
</script>

<style scoped>
.task-item {
  display: flex;
  align-items: flex-start;
  padding: 1.25rem;
  background: white;
  border-radius: 10px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  margin-bottom: 1rem;
  transition: all 0.3s ease;
  cursor: pointer;
  border-left: 4px solid transparent;
  position: relative;
  overflow: hidden;
}

.task-item:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.12);
}

.task-item.selected {
  border-left-color: #667eea;
  background-color: #f8fafc;
}

.task-item.done {
  opacity: 0.8;
  background-color: #f9fafb;
}

.task-item.done .task-title {
  text-decoration: line-through;
  color: #9ca3af;
}

.task-item.high-priority {
  border-left-color: #ef4444;
}

.task-checkbox {
  margin-right: 1rem;
  padding-top: 0.25rem;
}

.checkbox {
  width: 24px;
  height: 24px;
  border: 2px solid #d1d5db;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.2s;
}

.checkbox:hover {
  border-color: #667eea;
  transform: scale(1.1);
}

.checkbox.checked {
  background-color: #10b981;
  border-color: #10b981;
}

.checkmark {
  color: white;
  font-size: 0.875rem;
  font-weight: bold;
}

.task-content {
  flex: 1;
  min-width: 0;
}

.task-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 0.75rem;
  margin-bottom: 0.5rem;
}

.task-title {
  font-size: 1rem;
  font-weight: 600;
  color: #1f2937;
  margin: 0;
  line-height: 1.4;
  word-break: break-word;
}

.priority-badge {
  padding: 0.25rem 0.75rem;
  border-radius: 12px;
  font-size: 0.75rem;
  color: white;
  font-weight: 500;
  white-space: nowrap;
  flex-shrink: 0;
}

.task-description {
  color: #6b7280;
  font-size: 0.875rem;
  line-height: 1.5;
  margin: 0.5rem 0;
  word-break: break-word;
}

.task-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 1rem;
  margin-top: 0.75rem;
}

.meta-item {
  display: flex;
  align-items: center;
  gap: 0.375rem;
  color: #6b7280;
  font-size: 0.75rem;
}

.meta-icon {
  font-size: 0.875rem;
  opacity: 0.8;
}

.meta-text {
  white-space: nowrap;
}

.overdue-badge {
  background-color: #fee2e2;
  color: #dc2626;
  padding: 0.125rem 0.5rem;
  border-radius: 10px;
  font-size: 0.625rem;
  font-weight: 500;
  margin-left: 0.25rem;
}

.status-badge {
  padding: 0.25rem 0.75rem;
  border-radius: 12px;
  font-size: 0.75rem;
  color: white;
  font-weight: 500;
}

.task-actions {
  display: flex;
  gap: 0.5rem;
  margin-left: 1rem;
  opacity: 0;
  transition: opacity 0.2s;
}

.task-item:hover .task-actions {
  opacity: 1;
}

.action-btn {
  background: none;
  border: none;
  width: 36px;
  height: 36px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  font-size: 1.125rem;
  color: #6b7280;
  transition: all 0.2s;
}

.action-btn:hover {
  background-color: #f3f4f6;
  transform: scale(1.1);
}

.action-btn.active {
  background-color: #dbeafe;
  color: #3b82f6;
}

.action-btn.delete:hover {
  background-color: #fee2e2;
  color: #ef4444;
}

@media (max-width: 640px) {
  .task-item {
    padding: 1rem;
    flex-direction: column;
  }

  .task-checkbox {
    position: absolute;
    top: 1rem;
    right: 1rem;
    margin-right: 0;
    z-index: 1;
  }

  .task-header {
    flex-direction: column;
    gap: 0.5rem;
  }

  .priority-badge {
    align-self: flex-start;
  }

  .task-meta {
    gap: 0.75rem;
  }

  .task-actions {
    margin-left: 0;
    margin-top: 1rem;
    opacity: 1;
    justify-content: flex-end;
  }
}
</style>
