<template>
  <div
    class="task-card"
    :class="{
      done: task.status === 'done',
      overdue: isOverdue,
      selected: isSelected,
    }"
    @click="$emit('select', task.id)"
  >
    <div class="card-header">
      <div class="card-checkbox" @click.stop="toggleStatus">
        <div class="checkbox" :class="{ checked: task.status === 'done' }">
          <span v-if="task.status === 'done'" class="checkmark">✓</span>
        </div>
      </div>

      <div class="card-title">
        <h4>{{ task.title }}</h4>
      </div>

      <div class="card-priority" :style="{ backgroundColor: getPriorityColor(task.priority) }">
        {{ getPriorityText(task.priority) }}
      </div>
    </div>

    <div class="card-content">
      <p v-if="task.description" class="card-description">
        {{ task.description }}
      </p>

      <div v-if="task.tags && task.tags.length > 0" class="card-tags">
        <span v-for="tag in task.tags.slice(0, 3)" :key="tag" class="tag">
          {{ tag }}
        </span>
        <span v-if="task.tags.length > 3" class="tag-more"> +{{ task.tags.length - 3 }} </span>
      </div>
    </div>

    <div class="card-footer">
      <div class="card-dates">
        <div v-if="task.dueDate" class="date-item" :class="{ overdue: isOverdue }">
          <span class="date-icon">📅</span>
          <span class="date-text">{{ formatDate(task.dueDate) }}</span>
        </div>
        <div class="date-item">
          <span class="date-icon">🕒</span>
          <span class="date-text">{{ formatTime(task.updatedAt) }}</span>
        </div>
      </div>

      <div class="card-actions">
        <button class="action-btn" @click.stop="$emit('edit', task)" title="编辑">✏️</button>
        <button class="action-btn delete" @click.stop="$emit('delete', task.id)" title="删除">
          🗑️
        </button>
      </div>
    </div>

    <div class="card-status" :style="{ backgroundColor: getStatusColor(task.status) }">
      {{ getStatusText(task.status) }}
    </div>
  </div>
</template>

<script>
import {
  getPriorityColor,
  getPriorityText,
  getStatusColor,
  getStatusText,
} from "@/utils/taskModel";

export default {
  name: "TaskCard",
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

    toggleStatus() {
      const newStatus = this.task.status === "done" ? "todo" : "done";
      const updatedTask = {
        ...this.task,
        status: newStatus,
        updatedAt: new Date().toISOString(),
        completedAt: newStatus === "done" ? new Date().toISOString() : null,
      };
      this.$emit("update", updatedTask);
    },

    formatDate(dateString) {
      const date = new Date(dateString);
      const today = new Date();
      const tomorrow = new Date(today);
      tomorrow.setDate(tomorrow.getDate() + 1);

      const dateStr = date.toISOString().split("T")[0];
      const todayStr = today.toISOString().split("T")[0];
      const tomorrowStr = tomorrow.toISOString().split("T")[0];

      if (dateStr === todayStr) return "今天";
      if (dateStr === tomorrowStr) return "明天";

      return `${date.getMonth() + 1}/${date.getDate()}`;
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

      return `${date.getMonth() + 1}/${date.getDate()}`;
    },
  },
};
</script>

<style scoped>
.task-card {
  background: white;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  padding: 1.25rem;
  transition: all 0.3s ease;
  cursor: pointer;
  position: relative;
  overflow: hidden;
  border: 2px solid transparent;
}

.task-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 25px rgba(0, 0, 0, 0.12);
}

.task-card.selected {
  border-color: #4f46e5;
  background-color: #f8fafc;
}

.task-card.done {
  opacity: 0.8;
  background-color: #f9fafb;
}

.task-card.overdue {
  border-left: 4px solid #ef4444;
}

.card-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 0.75rem;
  margin-bottom: 1rem;
}

.card-checkbox {
  flex-shrink: 0;
}

.checkbox {
  width: 20px;
  height: 20px;
  border: 2px solid #d1d5db;
  border-radius: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.2s;
}

.checkbox:hover {
  border-color: #4f46e5;
}

.checkbox.checked {
  background-color: #10b981;
  border-color: #10b981;
}

.checkmark {
  color: white;
  font-size: 0.75rem;
  font-weight: bold;
}

.card-title {
  flex: 1;
  min-width: 0;
}

.card-title h4 {
  margin: 0;
  font-size: 1rem;
  font-weight: 600;
  color: #1f2937;
  line-height: 1.4;
  word-break: break-word;
}

.card-priority {
  padding: 0.25rem 0.5rem;
  border-radius: 12px;
  font-size: 0.75rem;
  color: white;
  font-weight: 500;
  white-space: nowrap;
  flex-shrink: 0;
}

.card-content {
  margin-bottom: 1rem;
}

.card-description {
  color: #6b7280;
  font-size: 0.875rem;
  line-height: 1.5;
  margin: 0 0 0.75rem 0;
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.card-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 0.25rem;
}

.tag {
  padding: 0.125rem 0.5rem;
  background: #f3f4f6;
  border-radius: 10px;
  font-size: 0.75rem;
  color: #4b5563;
}

.tag-more {
  padding: 0.125rem 0.5rem;
  background: #e5e7eb;
  border-radius: 10px;
  font-size: 0.75rem;
  color: #6b7280;
}

.card-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 0.75rem;
  border-top: 1px solid #e5e7eb;
}

.card-dates {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.date-item {
  display: flex;
  align-items: center;
  gap: 0.25rem;
  font-size: 0.75rem;
  color: #6b7280;
}

.date-item.overdue {
  color: #ef4444;
  font-weight: 500;
}

.date-icon {
  font-size: 0.875rem;
}

.card-actions {
  display: flex;
  gap: 0.25rem;
  opacity: 0;
  transition: opacity 0.2s;
}

.task-card:hover .card-actions {
  opacity: 1;
}

.action-btn {
  width: 32px;
  height: 32px;
  border-radius: 6px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: none;
  border: none;
  cursor: pointer;
  font-size: 1rem;
  color: #6b7280;
  transition: all 0.2s;
}

.action-btn:hover {
  background-color: #f3f4f6;
}

.action-btn.delete:hover {
  background-color: #fee2e2;
  color: #ef4444;
}

.card-status {
  position: absolute;
  top: 0;
  right: 0;
  padding: 0.25rem 0.75rem;
  border-radius: 0 12px 0 12px;
  font-size: 0.75rem;
  color: white;
  font-weight: 500;
}
</style>
