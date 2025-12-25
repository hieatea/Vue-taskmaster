<template>
  <div
    class="task-row"
    :class="{
      done: task.status === 'done',
      overdue: isOverdue,
      selected: isSelected,
    }"
  >
    <div class="table-col select-col">
      <input type="checkbox" :checked="isSelected" @change="$emit('select', task.id)" />
    </div>

    <div class="table-col title-col">
      <div class="title-content">
        <div class="title-text">{{ task.title }}</div>
        <div v-if="task.description" class="description-text">
          {{ task.description }}
        </div>
      </div>
    </div>

    <div class="table-col status-col">
      <span class="status-badge" :style="{ backgroundColor: getStatusColor(task.status) }">
        {{ getStatusText(task.status) }}
      </span>
    </div>

    <div class="table-col priority-col">
      <span class="priority-badge" :style="{ backgroundColor: getPriorityColor(task.priority) }">
        {{ getPriorityText(task.priority) }}
      </span>
    </div>

    <div class="table-col date-col">
      <div v-if="task.dueDate" class="date-cell" :class="{ overdue: isOverdue }">
        {{ formatDate(task.dueDate) }}
      </div>
      <div v-else class="date-cell empty">未设置</div>
    </div>

    <div class="table-col actions-col">
      <div class="row-actions">
        <button
          class="action-btn"
          :class="{ active: task.status === 'in-progress' }"
          @click="markInProgress"
          title="标记为进行中"
        >
          🔄
        </button>
        <button class="action-btn" @click="$emit('edit', task)" title="编辑">✏️</button>
        <button class="action-btn delete" @click="$emit('delete', task.id)" title="删除">🗑️</button>
      </div>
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
  name: "TaskRow",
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
      const today = new Date();
      const tomorrow = new Date(today);
      tomorrow.setDate(tomorrow.getDate() + 1);

      const dateStr = date.toISOString().split("T")[0];
      const todayStr = today.toISOString().split("T")[0];
      const tomorrowStr = tomorrow.toISOString().split("T")[0];

      if (dateStr === todayStr) return "今天";
      if (dateStr === tomorrowStr) return "明天";

      return `${date.getFullYear()}-${(date.getMonth() + 1).toString().padStart(2, "0")}-${date
        .getDate()
        .toString()
        .padStart(2, "0")}`;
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
.task-row {
  display: grid;
  grid-template-columns: 50px 1fr 100px 100px 120px 100px;
  padding: 1rem;
  border-bottom: 1px solid #e5e7eb;
  transition: background-color 0.2s;
}

.task-row:hover {
  background-color: #f9fafb;
}

.task-row.selected {
  background-color: #f0f9ff;
}

.task-row.done {
  opacity: 0.8;
  background-color: #fafafa;
}

.task-row.done .title-text {
  text-decoration: line-through;
  color: #9ca3af;
}

.table-col {
  padding: 0.5rem;
  display: flex;
  align-items: center;
}

.select-col input[type="checkbox"] {
  width: 18px;
  height: 18px;
  cursor: pointer;
}

.title-content {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.title-text {
  font-weight: 500;
  color: #1f2937;
  word-break: break-word;
}

.description-text {
  font-size: 0.875rem;
  color: #6b7280;
  line-height: 1.4;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.status-badge,
.priority-badge {
  padding: 0.25rem 0.75rem;
  border-radius: 12px;
  font-size: 0.75rem;
  color: white;
  font-weight: 500;
  display: inline-block;
}

.date-cell {
  font-size: 0.875rem;
  color: #4b5563;
}

.date-cell.overdue {
  color: #ef4444;
  font-weight: 500;
}

.date-cell.empty {
  color: #9ca3af;
  font-style: italic;
}

.row-actions {
  display: flex;
  gap: 0.5rem;
  opacity: 0;
  transition: opacity 0.2s;
}

.task-row:hover .row-actions {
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

.action-btn.active {
  background-color: #dbeafe;
  color: #3b82f6;
}

.action-btn.delete:hover {
  background-color: #fee2e2;
  color: #ef4444;
}

@media (max-width: 768px) {
  .task-row {
    grid-template-columns: 40px 1fr 70px 70px;
  }

  .date-col,
  .actions-col {
    display: none;
  }
}
</style>
