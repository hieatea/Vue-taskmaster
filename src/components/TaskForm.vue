<template>
  <div class="task-form-overlay" v-if="visible" @click="handleOverlayClick">
    <div class="task-form-container" @click.stop>
      <div class="task-form-header">
        <h3>{{ isEditMode ? "编辑任务" : "添加新任务" }}</h3>
        <button class="close-btn" @click="close">×</button>
      </div>

      <form @submit.prevent="handleSubmit" class="task-form" novalidate>
        <!-- 任务标题 -->
        <div class="form-group" :class="{ 'has-error': errors.title }">
          <label for="title"> 任务标题 <span class="required">*</span> </label>
          <input
            type="text"
            id="title"
            v-model="formData.title"
            placeholder="请输入任务标题"
            required
            maxlength="100"
            @blur="validateField('title')"
            @input="clearError('title')"
          />
          <div v-if="errors.title" class="error-message">
            <span class="error-icon">⚠️</span> {{ errors.title }}
          </div>
          <div class="field-help">最多100个字符，已输入 {{ formData.title.length }}/100</div>
        </div>

        <!-- 任务描述 -->
        <div class="form-group" :class="{ 'has-error': errors.description }">
          <label for="description">任务描述</label>
          <textarea
            id="description"
            v-model="formData.description"
            placeholder="请输入任务描述（可选）"
            rows="4"
            maxlength="500"
            @blur="validateField('description')"
            @input="
              clearError('description');
              updateDescriptionHeight();
            "
            ref="descriptionTextarea"
          ></textarea>
          <div v-if="errors.description" class="error-message">
            <span class="error-icon">⚠️</span> {{ errors.description }}
          </div>
          <div class="field-help">
            {{ formData.description.length }}/500 字符
            <span v-if="formData.description.length > 450" class="warning-text">
              接近字数限制
            </span>
          </div>
        </div>

        <!-- 任务标签 -->
        <div class="form-group">
          <label>任务标签</label>
          <div class="tag-input">
            <div class="selected-tags">
              <span v-for="(tag, index) in formData.tags" :key="index" class="selected-tag">
                {{ tag }}
                <button type="button" class="remove-tag" @click="removeTag(index)">×</button>
              </span>
            </div>
            <div class="tag-input-wrapper">
              <input
                type="text"
                v-model="tagInput"
                placeholder="添加标签（回车确认）"
                @keydown.enter.prevent="addTag"
                @keydown.space.prevent="addTag"
                @keydown.delete="handleTagDelete"
              />
              <div class="suggested-tags" v-if="tagInput && suggestedTags.length > 0">
                <span
                  v-for="tag in suggestedTags"
                  :key="tag"
                  class="suggested-tag"
                  @click="selectSuggestedTag(tag)"
                >
                  {{ tag }}
                </span>
              </div>
            </div>
          </div>
          <div class="field-help">最多添加5个标签，按回车或空格添加</div>
        </div>

        <div class="form-row">
          <!-- 截止日期 -->
          <div class="form-group" :class="{ 'has-error': errors.dueDate }">
            <label for="dueDate">截止日期</label>
            <div class="date-input-wrapper">
              <input
                type="date"
                id="dueDate"
                v-model="formData.dueDate"
                :min="today"
                @blur="validateField('dueDate')"
                @change="clearError('dueDate')"
              />
              <div class="date-presets">
                <button type="button" class="date-preset" @click="setDatePreset('today')">
                  今天
                </button>
                <button type="button" class="date-preset" @click="setDatePreset('tomorrow')">
                  明天
                </button>
                <button type="button" class="date-preset" @click="setDatePreset('nextWeek')">
                  下周
                </button>
              </div>
            </div>
            <div v-if="errors.dueDate" class="error-message">
              <span class="error-icon">⚠️</span> {{ errors.dueDate }}
            </div>
          </div>

          <!-- 优先级 -->
          <div class="form-group">
            <label for="priority">优先级</label>
            <div class="priority-options">
              <label
                v-for="option in priorityOptions"
                :key="option.value"
                class="priority-option"
                :class="{ selected: formData.priority === option.value }"
              >
                <input
                  type="radio"
                  :value="option.value"
                  v-model="formData.priority"
                  class="priority-radio"
                />
                <span class="priority-label">
                  <span class="priority-icon">{{ option.icon }}</span>
                  <span class="priority-text">{{ option.label }}</span>
                </span>
              </label>
            </div>
          </div>
        </div>

        <!-- 提醒设置 -->
        <div class="form-group">
          <label>提醒设置</label>
          <div class="reminder-options">
            <select v-model="formData.reminder" class="reminder-select">
              <option value="none">不提醒</option>
              <option value="30min">截止前30分钟</option>
              <option value="1h">截止前1小时</option>
              <option value="3h">截止前3小时</option>
              <option value="1d">截止前1天</option>
              <option value="2d">截止前2天</option>
              <option value="1w">截止前1周</option>
            </select>
            <div class="reminder-preview" v-if="formData.dueDate && formData.reminder !== 'none'">
              将在 {{ getReminderTime() }} 提醒
            </div>
          </div>
        </div>

        <!-- 编辑模式下显示状态选项 -->
        <div v-if="isEditMode" class="form-group">
          <label for="status">状态</label>
          <div class="status-options">
            <label
              v-for="option in statusOptions"
              :key="option.value"
              class="status-option"
              :class="{
                selected: formData.status === option.value,
                disabled: formData.status === 'done' && option.value !== 'done',
              }"
            >
              <input
                type="radio"
                :value="option.value"
                v-model="formData.status"
                class="status-radio"
                :disabled="formData.status === 'done' && option.value !== 'done'"
              />
              <span class="status-label">
                <span class="status-icon">{{ option.icon }}</span>
                <span class="status-text">{{ option.label }}</span>
              </span>
            </label>
          </div>
        </div>

        <!-- 表单验证摘要 -->
        <div v-if="hasErrors" class="validation-summary">
          <div class="summary-header">
            <span class="summary-icon">⚠️</span>
            <strong>请修正以下错误：</strong>
          </div>
          <ul class="error-list">
            <li v-for="(error, field) in errors" :key="field" v-if="error">
              {{ fieldLabels[field] }}: {{ error }}
            </li>
          </ul>
        </div>

        <div class="form-actions">
          <button type="button" class="btn-secondary" @click="close">取消</button>
          <button type="submit" class="btn-primary" :disabled="isSubmitting">
            <span v-if="isSubmitting" class="loading-spinner"></span>
            {{ isEditMode ? "更新任务" : "创建任务" }}
          </button>
        </div>
      </form>
    </div>
  </div>
</template>

<script>
import { Task, TaskStatus, TaskPriority } from "@/utils/taskModel";

export default {
  name: "TaskForm",
  props: {
    visible: {
      type: Boolean,
      default: false,
    },
    task: {
      type: Object,
      default: null,
    },
  },
  emits: ["close", "save"],
  data() {
    return {
      formData: {
        title: "",
        description: "",
        tags: [],
        dueDate: "",
        priority: TaskPriority.MEDIUM,
        reminder: "none",
        status: TaskStatus.TODO,
      },
      tagInput: "",
      errors: {},
      isSubmitting: false,
      today: new Date().toISOString().split("T")[0],
      fieldLabels: {
        title: "任务标题",
        description: "任务描述",
        dueDate: "截止日期",
      },
      priorityOptions: [
        { value: "low", label: "低", icon: "⬇️" },
        { value: "medium", label: "中", icon: "➡️" },
        { value: "high", label: "高", icon: "⬆️" },
      ],
      statusOptions: [
        { value: "todo", label: "待办", icon: "⏳" },
        { value: "in-progress", label: "进行中", icon: "🔄" },
        { value: "done", label: "已完成", icon: "✅" },
      ],
      availableTags: ["工作", "学习", "生活", "购物", "健康", "娱乐", "重要", "紧急", "个人"],
    };
  },
  computed: {
    isEditMode() {
      return !!this.task;
    },
    hasErrors() {
      return Object.values(this.errors).some((error) => error);
    },
    suggestedTags() {
      if (!this.tagInput) return [];
      const input = this.tagInput.toLowerCase();
      return this.availableTags
        .filter((tag) => tag.toLowerCase().includes(input) && !this.formData.tags.includes(tag))
        .slice(0, 5);
    },
  },
  watch: {
    visible(newVal) {
      if (newVal) {
        this.resetForm();
        if (this.task) {
          this.formData = {
            ...this.task,
            tags: this.task.tags || [],
            reminder: this.task.reminder || "none",
          };
        }
        this.$nextTick(() => {
          this.updateDescriptionHeight();
        });
      }
    },
  },
  methods: {
    resetForm() {
      this.formData = {
        title: "",
        description: "",
        tags: [],
        dueDate: "",
        priority: TaskPriority.MEDIUM,
        reminder: "none",
        status: TaskStatus.TODO,
      };
      this.tagInput = "";
      this.errors = {};
      this.isSubmitting = false;
    },

    updateDescriptionHeight() {
      const textarea = this.$refs.descriptionTextarea;
      if (textarea) {
        textarea.style.height = "auto";
        textarea.style.height = Math.min(textarea.scrollHeight, 200) + "px";
      }
    },

    validateField(field) {
      switch (field) {
        case "title":
          if (!this.formData.title.trim()) {
            this.errors.title = "任务标题不能为空";
          } else if (this.formData.title.length > 100) {
            this.errors.title = "标题不能超过100个字符";
          } else {
            this.clearError("title");
          }
          break;

        case "description":
          if (this.formData.description.length > 500) {
            this.errors.description = "描述不能超过500个字符";
          } else {
            this.clearError("description");
          }
          break;

        case "dueDate":
          if (this.formData.dueDate) {
            const dueDate = new Date(this.formData.dueDate);
            const today = new Date(this.today);
            if (dueDate < today) {
              this.errors.dueDate = "截止日期不能是过去的时间";
            } else {
              this.clearError("dueDate");
            }
          }
          break;
      }
    },

    clearError(field) {
      if (this.errors[field]) {
        this.errors[field] = "";
      }
    },

    validateForm() {
      // 清除所有错误
      this.errors = {};

      // 验证必填字段
      if (!this.formData.title.trim()) {
        this.errors.title = "任务标题不能为空";
      } else if (this.formData.title.length > 100) {
        this.errors.title = "标题不能超过100个字符";
      }

      // 验证描述
      if (this.formData.description.length > 500) {
        this.errors.description = "描述不能超过500个字符";
      }

      // 验证截止日期
      if (this.formData.dueDate) {
        const dueDate = new Date(this.formData.dueDate);
        const today = new Date(this.today);
        if (dueDate < today) {
          this.errors.dueDate = "截止日期不能是过去的时间";
        }
      }

      // 验证标签数量
      if (this.formData.tags.length > 5) {
        this.errors.tags = "最多只能添加5个标签";
      }

      return !this.hasErrors;
    },

    handleSubmit() {
      if (!this.validateForm()) {
        // 滚动到第一个错误字段
        const firstErrorField = Object.keys(this.errors).find((field) => this.errors[field]);
        if (firstErrorField) {
          const element = document.getElementById(firstErrorField);
          if (element) {
            element.scrollIntoView({ behavior: "smooth", block: "center" });
            element.focus();
          }
        }
        return;
      }

      this.isSubmitting = true;

      // 模拟网络延迟
      setTimeout(() => {
        const taskData = { ...this.formData };

        if (this.isEditMode) {
          taskData.updatedAt = new Date().toISOString();
          if (taskData.status === "done" && !this.task.completedAt) {
            taskData.completedAt = new Date().toISOString();
          } else if (taskData.status !== "done") {
            taskData.completedAt = null;
          }
        } else {
          const task = new Task(
            taskData.title,
            taskData.description,
            taskData.dueDate,
            taskData.priority
          );
          taskData.id = task.id;
          taskData.createdAt = task.createdAt;
          taskData.updatedAt = task.updatedAt;
          taskData.tags = taskData.tags || [];
          taskData.reminder = taskData.reminder || "none";
        }

        this.$emit("save", taskData);
        this.close();
      }, 500);
    },

    close() {
      this.resetForm();
      this.$emit("close");
    },

    handleOverlayClick(event) {
      if (event.target.classList.contains("task-form-overlay")) {
        this.close();
      }
    },

    // 标签相关方法
    addTag() {
      if (!this.tagInput.trim() || this.formData.tags.length >= 5) return;

      const tag = this.tagInput.trim();
      if (!this.formData.tags.includes(tag)) {
        this.formData.tags.push(tag);
      }

      this.tagInput = "";
    },

    removeTag(index) {
      this.formData.tags.splice(index, 1);
    },

    selectSuggestedTag(tag) {
      if (this.formData.tags.length < 5 && !this.formData.tags.includes(tag)) {
        this.formData.tags.push(tag);
      }
      this.tagInput = "";
    },

    handleTagDelete() {
      if (!this.tagInput && this.formData.tags.length > 0) {
        this.formData.tags.pop();
      }
    },

    // 日期预设
    setDatePreset(preset) {
      const today = new Date();

      switch (preset) {
        case "today":
          this.formData.dueDate = today.toISOString().split("T")[0];
          break;
        case "tomorrow":
          const tomorrow = new Date(today);
          tomorrow.setDate(tomorrow.getDate() + 1);
          this.formData.dueDate = tomorrow.toISOString().split("T")[0];
          break;
        case "nextWeek":
          const nextWeek = new Date(today);
          nextWeek.setDate(nextWeek.getDate() + 7);
          this.formData.dueDate = nextWeek.toISOString().split("T")[0];
          break;
      }
    },

    // 提醒时间计算
    getReminderTime() {
      if (!this.formData.dueDate || this.formData.reminder === "none") return "";

      const dueDate = new Date(this.formData.dueDate);
      let reminderTime = new Date(dueDate);

      switch (this.formData.reminder) {
        case "30min":
          reminderTime.setMinutes(reminderTime.getMinutes() - 30);
          break;
        case "1h":
          reminderTime.setHours(reminderTime.getHours() - 1);
          break;
        case "3h":
          reminderTime.setHours(reminderTime.getHours() - 3);
          break;
        case "1d":
          reminderTime.setDate(reminderTime.getDate() - 1);
          break;
        case "2d":
          reminderTime.setDate(reminderTime.getDate() - 2);
          break;
        case "1w":
          reminderTime.setDate(reminderTime.getDate() - 7);
          break;
      }

      return reminderTime.toLocaleString("zh-CN", {
        month: "long",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
    },
  },
};
</script>

<style scoped>
.task-form-overlay {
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
  padding: 1rem;
}

.task-form-container {
  background: white;
  border-radius: 16px;
  width: 90%;
  max-width: 600px;
  max-height: 90vh;
  overflow-y: auto;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
  animation: slideIn 0.3s ease;
}

.task-form-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1.5rem;
  border-bottom: 1px solid #e5e7eb;
  background: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%);
  border-radius: 16px 16px 0 0;
}

.task-form-header h3 {
  margin: 0;
  color: #1f2937;
  font-size: 1.5rem;
  font-weight: 600;
}

.close-btn {
  background: none;
  border: none;
  font-size: 1.5rem;
  cursor: pointer;
  color: #6b7280;
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  transition: all 0.2s;
}

.close-btn:hover {
  background-color: #f3f4f6;
  color: #374151;
}

.task-form {
  padding: 1.5rem;
}

.form-group {
  margin-bottom: 1.5rem;
}

.form-group label {
  display: block;
  margin-bottom: 0.5rem;
  color: #374151;
  font-weight: 600;
  font-size: 0.875rem;
}

.required {
  color: #ef4444;
}

.form-group input,
.form-group textarea,
.form-group select {
  width: 100%;
  padding: 0.75rem;
  border: 2px solid #e5e7eb;
  border-radius: 8px;
  font-size: 0.875rem;
  transition: all 0.2s;
  font-family: inherit;
}

.form-group input:focus,
.form-group textarea:focus,
.form-group select:focus {
  outline: none;
  border-color: #4f46e5;
  box-shadow: 0 0 0 3px rgba(79, 70, 229, 0.1);
}

.form-group.has-error input,
.form-group.has-error textarea,
.form-group.has-error select {
  border-color: #ef4444;
}

.form-group.has-error input:focus,
.form-group.has-error textarea:focus,
.form-group.has-error select:focus {
  border-color: #ef4444;
  box-shadow: 0 0 0 3px rgba(239, 68, 68, 0.1);
}

.error-message {
  color: #ef4444;
  font-size: 0.75rem;
  margin-top: 0.25rem;
  display: flex;
  align-items: center;
  gap: 0.25rem;
}

.error-icon {
  font-size: 0.875rem;
}

.field-help {
  font-size: 0.75rem;
  color: #6b7280;
  margin-top: 0.25rem;
  display: flex;
  justify-content: space-between;
}

.warning-text {
  color: #f59e0b;
  font-weight: 500;
}

/* 标签输入 */
.tag-input {
  border: 2px solid #e5e7eb;
  border-radius: 8px;
  padding: 0.5rem;
  background: white;
}

.selected-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  margin-bottom: 0.5rem;
  min-height: 32px;
}

.selected-tag {
  display: inline-flex;
  align-items: center;
  gap: 0.25rem;
  padding: 0.25rem 0.75rem;
  background: #f3f4f6;
  border-radius: 15px;
  font-size: 0.875rem;
  color: #4b5563;
}

.remove-tag {
  background: none;
  border: none;
  cursor: pointer;
  color: #9ca3af;
  font-size: 1rem;
  width: 16px;
  height: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  transition: all 0.2s;
}

.remove-tag:hover {
  background: #e5e7eb;
  color: #374151;
}

.tag-input-wrapper {
  position: relative;
}

.tag-input-wrapper input {
  border: none;
  padding: 0.5rem;
  width: 100%;
  font-size: 0.875rem;
}

.tag-input-wrapper input:focus {
  outline: none;
  box-shadow: none;
}

.suggested-tags {
  position: absolute;
  top: 100%;
  left: 0;
  right: 0;
  background: white;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  z-index: 10;
  margin-top: 0.25rem;
}

.suggested-tag {
  display: block;
  padding: 0.5rem 0.75rem;
  cursor: pointer;
  font-size: 0.875rem;
  color: #4b5563;
  transition: all 0.2s;
}

.suggested-tag:hover {
  background: #f3f4f6;
}

/* 日期输入 */
.date-input-wrapper {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.date-presets {
  display: flex;
  gap: 0.5rem;
}

.date-preset {
  padding: 0.25rem 0.75rem;
  background: #f3f4f6;
  border: 1px solid #e5e7eb;
  border-radius: 15px;
  font-size: 0.75rem;
  color: #4b5563;
  cursor: pointer;
  transition: all 0.2s;
}

.date-preset:hover {
  background: #e5e7eb;
}

/* 优先级选项 */
.priority-options {
  display: flex;
  gap: 0.5rem;
}

.priority-option {
  flex: 1;
  border: 2px solid #e5e7eb;
  border-radius: 8px;
  padding: 0.75rem;
  cursor: pointer;
  transition: all 0.2s;
}

.priority-option:hover {
  border-color: #d1d5db;
}

.priority-option.selected {
  border-color: #4f46e5;
  background: #f5f3ff;
}

.priority-radio {
  display: none;
}

.priority-label {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.25rem;
}

.priority-icon {
  font-size: 1.25rem;
}

.priority-text {
  font-size: 0.875rem;
  font-weight: 500;
  color: #4b5563;
}

.priority-option.selected .priority-text {
  color: #4f46e5;
}

/* 状态选项 */
.status-options {
  display: flex;
  gap: 0.5rem;
}

.status-option {
  flex: 1;
  border: 2px solid #e5e7eb;
  border-radius: 8px;
  padding: 0.75rem;
  cursor: pointer;
  transition: all 0.2s;
}

.status-option:hover:not(.disabled) {
  border-color: #d1d5db;
}

.status-option.selected {
  border-color: #4f46e5;
  background: #f5f3ff;
}

.status-option.disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.status-radio {
  display: none;
}

.status-label {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.25rem;
}

.status-icon {
  font-size: 1.25rem;
}

.status-text {
  font-size: 0.875rem;
  font-weight: 500;
  color: #4b5563;
}

.status-option.selected .status-text {
  color: #4f46e5;
}

/* 提醒设置 */
.reminder-options {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.reminder-select {
  width: 100%;
}

.reminder-preview {
  font-size: 0.875rem;
  color: #10b981;
  padding: 0.5rem;
  background: #f0fdf4;
  border-radius: 6px;
  text-align: center;
}

/* 表单验证摘要 */
.validation-summary {
  background: #fef2f2;
  border: 1px solid #fecaca;
  border-radius: 8px;
  padding: 1rem;
  margin-bottom: 1.5rem;
}

.summary-header {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin-bottom: 0.5rem;
  color: #991b1b;
  font-size: 0.875rem;
}

.summary-icon {
  font-size: 1rem;
}

.error-list {
  margin: 0;
  padding-left: 1.5rem;
  color: #991b1b;
  font-size: 0.875rem;
}

.error-list li {
  margin-bottom: 0.25rem;
}

/* 表单操作 */
.form-actions {
  display: flex;
  justify-content: flex-end;
  gap: 1rem;
  margin-top: 2rem;
  padding-top: 1.5rem;
  border-top: 1px solid #e5e7eb;
}

.btn-secondary {
  padding: 0.75rem 1.5rem;
  background: white;
  border: 1px solid #d1d5db;
  color: #374151;
  border-radius: 8px;
  font-weight: 500;
  font-size: 0.875rem;
  cursor: pointer;
  transition: all 0.2s;
}

.btn-secondary:hover {
  background: #f9fafb;
}

.btn-primary {
  padding: 0.75rem 1.5rem;
  background: linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%);
  color: white;
  border: none;
  border-radius: 8px;
  font-weight: 500;
  font-size: 0.875rem;
  cursor: pointer;
  transition: all 0.2s;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.btn-primary:hover:not(:disabled) {
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(79, 70, 229, 0.3);
}

.btn-primary:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.loading-spinner {
  width: 16px;
  height: 16px;
  border: 2px solid rgba(255, 255, 255, 0.3);
  border-top-color: white;
  border-radius: 50%;
  animation: spin 1s linear infinite;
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

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

/* 响应式设计 */
@media (max-width: 768px) {
  .task-form-container {
    width: 95%;
    margin: 1rem;
  }

  .form-row {
    flex-direction: column;
  }

  .priority-options,
  .status-options {
    flex-direction: column;
  }

  .priority-option,
  .status-option {
    flex: none;
  }
}
</style>
