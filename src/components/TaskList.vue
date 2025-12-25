<template>
  <div class="task-list-container">
    <!-- 高级筛选面板 -->
    <div class="advanced-filters" :class="{ expanded: showAdvancedFilters }">
      <div class="filters-header">
        <h3>高级筛选</h3>
        <button class="close-filters" @click="showAdvancedFilters = false">×</button>
      </div>

      <div class="filters-grid">
        <div class="filter-group">
          <label>创建时间范围</label>
          <div class="date-range">
            <input type="date" v-model="filters.createdAfter" class="date-input" />
            <span>至</span>
            <input type="date" v-model="filters.createdBefore" class="date-input" />
          </div>
        </div>

        <div class="filter-group">
          <label>完成时间范围</label>
          <div class="date-range">
            <input type="date" v-model="filters.completedAfter" class="date-input" />
            <span>至</span>
            <input type="date" v-model="filters.completedBefore" class="date-input" />
          </div>
        </div>

        <div class="filter-group">
          <label>标签筛选</label>
          <div class="tag-filters">
            <span
              v-for="tag in availableTags"
              :key="tag"
              class="tag-option"
              :class="{ selected: filters.tags.includes(tag) }"
              @click="toggleTagFilter(tag)"
            >
              {{ tag }}
            </span>
          </div>
        </div>

        <div class="filter-group">
          <label>仅显示逾期任务</label>
          <label class="toggle-switch small">
            <input type="checkbox" v-model="filters.overdueOnly" />
            <span class="toggle-slider"></span>
          </label>
        </div>
      </div>

      <div class="filters-actions">
        <button class="btn-secondary" @click="resetAdvancedFilters">重置</button>
        <button class="btn-primary" @click="applyAdvancedFilters">应用筛选</button>
      </div>
    </div>

    <!-- 主筛选控件 -->
    <div class="task-list-controls">
      <div class="controls-top">
        <div class="search-box">
          <input
            type="text"
            v-model="searchQuery"
            placeholder="搜索任务标题或描述..."
            class="search-input"
            @keyup.enter="handleSearch"
          />
          <button class="search-btn" @click="handleSearch">
            <span class="search-icon">🔍</span>
          </button>
          <div v-if="searchQuery" class="search-clear" @click="clearSearch">×</div>
        </div>

        <div class="quick-filters">
          <div class="filter-tags">
            <span
              v-for="filter in activeQuickFilters"
              :key="filter.label"
              class="active-filter-tag"
              @click="removeQuickFilter(filter.type, filter.value)"
            >
              {{ filter.label }}
              <span class="remove-filter">×</span>
            </span>
          </div>

          <button
            class="advanced-filters-toggle"
            @click="showAdvancedFilters = !showAdvancedFilters"
          >
            {{ showAdvancedFilters ? "收起" : "高级筛选" }}
            <span class="toggle-icon">▼</span>
          </button>
        </div>
      </div>

      <div class="controls-bottom">
        <div class="sort-options">
          <label>排序:</label>
          <select v-model="sortBy" class="sort-select">
            <option value="createdAt">创建时间 (最新)</option>
            <option value="createdAtAsc">创建时间 (最早)</option>
            <option value="dueDate">截止日期 (最近)</option>
            <option value="dueDateAsc">截止日期 (最远)</option>
            <option value="priority">优先级 (高→低)</option>
            <option value="priorityAsc">优先级 (低→高)</option>
            <option value="title">标题 (A→Z)</option>
            <option value="titleDesc">标题 (Z→A)</option>
          </select>
        </div>

        <div class="view-options">
          <label>视图:</label>
          <button
            class="view-btn"
            :class="{ active: viewMode === 'list' }"
            @click="viewMode = 'list'"
            title="列表视图"
          >
            ≡
          </button>
          <button
            class="view-btn"
            :class="{ active: viewMode === 'grid' }"
            @click="viewMode = 'grid'"
            title="网格视图"
          >
            ⧉
          </button>
          <button
            class="view-btn"
            :class="{ active: viewMode === 'compact' }"
            @click="viewMode = 'compact'"
            title="紧凑视图"
          >
            ☰
          </button>
        </div>

        <div class="bulk-actions" v-if="selectedTasks.length > 0">
          <span class="selected-count"> 已选择 {{ selectedTasks.length }} 个任务 </span>
          <button class="bulk-action-btn" @click="markSelectedAsDone">✅ 标记完成</button>
          <button class="bulk-action-btn" @click="deleteSelectedTasks">🗑️ 删除</button>
          <button class="bulk-action-btn" @click="clearSelection">✕ 取消选择</button>
        </div>
      </div>
    </div>

    <!-- 任务统计摘要 -->
    <div class="task-summary">
      <div class="summary-item">
        <span class="summary-label">显示:</span>
        <span class="summary-value">{{ filteredTasks.length }} / {{ totalTasks }}</span>
      </div>
      <div class="summary-item">
        <span class="summary-label">已完成:</span>
        <span class="summary-value">{{ stats.completed }} ({{ stats.completionRate }}%)</span>
      </div>
      <div class="summary-item">
        <span class="summary-label">逾期:</span>
        <span class="summary-value overdue">{{ stats.overdue }}</span>
      </div>
      <div class="summary-item">
        <span class="summary-label">优先级分布:</span>
        <div class="priority-distribution">
          <span class="priority-dot high"></span> {{ stats.priority.high }}
          <span class="priority-dot medium"></span> {{ stats.priority.medium }}
          <span class="priority-dot low"></span> {{ stats.priority.low }}
        </div>
      </div>
    </div>

    <!-- 任务列表 -->
    <div class="task-list" :class="`view-${viewMode}`">
      <template v-if="filteredTasks.length > 0">
        <template v-if="viewMode === 'list'">
          <TaskItem
            v-for="task in sortedTasks"
            :key="task.id"
            :task="task"
            :is-selected="selectedTasks.includes(task.id)"
            @select="toggleTaskSelection(task.id)"
            @edit="$emit('edit', task)"
            @delete="$emit('delete', task.id)"
            @update="$emit('update', task)"
          />
        </template>

        <template v-else-if="viewMode === 'grid'">
          <div class="task-grid">
            <TaskCard
              v-for="task in sortedTasks"
              :key="task.id"
              :task="task"
              :is-selected="selectedTasks.includes(task.id)"
              @select="toggleTaskSelection(task.id)"
              @edit="$emit('edit', task)"
              @delete="$emit('delete', task.id)"
              @update="$emit('update', task)"
            />
          </div>
        </template>

        <template v-else-if="viewMode === 'compact'">
          <div class="task-table">
            <div class="table-header">
              <div class="table-col select-col">
                <input type="checkbox" :checked="isAllSelected" @change="toggleSelectAll" />
              </div>
              <div class="table-col title-col">任务标题</div>
              <div class="table-col status-col">状态</div>
              <div class="table-col priority-col">优先级</div>
              <div class="table-col date-col">截止日期</div>
              <div class="table-col actions-col">操作</div>
            </div>
            <TaskRow
              v-for="task in sortedTasks"
              :key="task.id"
              :task="task"
              :is-selected="selectedTasks.includes(task.id)"
              @select="toggleTaskSelection(task.id)"
              @edit="$emit('edit', task)"
              @delete="$emit('delete', task.id)"
              @update="$emit('update', task)"
            />
          </div>
        </template>
      </template>

      <div v-else class="empty-state">
        <div class="empty-icon">🔍</div>
        <h3>没有找到匹配的任务</h3>
        <p v-if="hasActiveFilters">尝试调整筛选条件或清除筛选</p>
        <p v-else>点击"添加任务"按钮开始创建任务</p>
        <div class="empty-actions">
          <button v-if="hasActiveFilters" class="btn-outline" @click="clearAllFilters">
            清除所有筛选
          </button>
          <button v-if="totalTasks === 0" class="btn-primary" @click="$emit('add-task')">
            ＋ 创建第一个任务
          </button>
        </div>
      </div>
    </div>

    <!-- 分页控件 -->
    <div v-if="filteredTasks.length > 0" class="pagination">
      <div class="pagination-info">
        显示 {{ startIndex + 1 }} - {{ endIndex }} 条，共 {{ filteredTasks.length }} 条
      </div>
      <div class="pagination-controls">
        <button class="pagination-btn" :disabled="currentPage === 1" @click="prevPage">
          ← 上一页
        </button>
        <div class="page-numbers">
          <button
            v-for="page in visiblePages"
            :key="page"
            class="page-btn"
            :class="{ active: page === currentPage }"
            @click="goToPage(page)"
          >
            {{ page }}
          </button>
          <span v-if="showEllipsis">...</span>
        </div>
        <button class="pagination-btn" :disabled="currentPage === totalPages" @click="nextPage">
          下一页 →
        </button>
      </div>
      <div class="page-size">
        <label>每页显示:</label>
        <select v-model="pageSize" class="page-size-select">
          <option value="10">10</option>
          <option value="20">20</option>
          <option value="50">50</option>
          <option value="100">100</option>
        </select>
      </div>
    </div>
  </div>
</template>

<script>
import { getStatusText, getPriorityText, getPriorityColor, TaskStatus } from "@/utils/taskModel";
import TaskItem from "./TaskItem.vue";
import TaskCard from "./TaskCard.vue";
import TaskRow from "./TaskRow.vue";

export default {
  name: "TaskList",
  components: {
    TaskItem,
    TaskCard,
    TaskRow,
  },
  props: {
    tasks: {
      type: Array,
      required: true,
      default: () => [],
    },
  },
  emits: ["edit", "delete", "update", "add-task", "bulk-update", "bulk-delete"],
  data() {
    return {
      // 搜索和基础筛选
      searchQuery: "",
      statusFilter: "all",
      priorityFilter: "all",

      // 高级筛选
      showAdvancedFilters: false,
      filters: {
        createdAfter: "",
        createdBefore: "",
        completedAfter: "",
        completedBefore: "",
        tags: [],
        overdueOnly: false,
      },

      // 排序和视图
      sortBy: "createdAt",
      viewMode: "list",

      // 批量操作
      selectedTasks: [],

      // 分页
      currentPage: 1,
      pageSize: 20,

      // 可用标签
      availableTags: ["工作", "学习", "生活", "购物", "健康", "娱乐"],
    };
  },
  computed: {
    // 基础筛选结果
    baseFilteredTasks() {
      return this.tasks.filter((task) => {
        // 搜索过滤
        const matchesSearch =
          !this.searchQuery ||
          task.title.toLowerCase().includes(this.searchQuery.toLowerCase()) ||
          (task.description &&
            task.description.toLowerCase().includes(this.searchQuery.toLowerCase()));

        // 状态过滤
        const matchesStatus = this.statusFilter === "all" || task.status === this.statusFilter;

        // 优先级过滤
        const matchesPriority =
          this.priorityFilter === "all" || task.priority === this.priorityFilter;

        return matchesSearch && matchesStatus && matchesPriority;
      });
    },

    // 高级筛选结果
    filteredTasks() {
      return this.baseFilteredTasks.filter((task) => {
        // 创建时间范围
        if (this.filters.createdAfter && task.createdAt < this.filters.createdAfter) {
          return false;
        }
        if (this.filters.createdBefore && task.createdAt > this.filters.createdBefore) {
          return false;
        }

        // 完成时间范围
        if (task.completedAt) {
          if (this.filters.completedAfter && task.completedAt < this.filters.completedAfter) {
            return false;
          }
          if (this.filters.completedBefore && task.completedAt > this.filters.completedBefore) {
            return false;
          }
        }

        // 标签筛选（假设任务有tags属性）
        if (this.filters.tags.length > 0 && task.tags) {
          const hasMatchingTag = task.tags.some((tag) => this.filters.tags.includes(tag));
          if (!hasMatchingTag) return false;
        }

        // 逾期任务筛选
        if (this.filters.overdueOnly) {
          if (!task.dueDate || task.status === "done") return false;
          const today = new Date().toISOString().split("T")[0];
          if (task.dueDate >= today) return false;
        }

        return true;
      });
    },

    // 排序后的任务
    sortedTasks() {
      return [...this.filteredTasks]
        .sort((a, b) => {
          switch (this.sortBy) {
            case "createdAt":
              return new Date(b.createdAt) - new Date(a.createdAt);
            case "createdAtAsc":
              return new Date(a.createdAt) - new Date(b.createdAt);
            case "dueDate":
              if (!a.dueDate) return 1;
              if (!b.dueDate) return -1;
              return new Date(a.dueDate) - new Date(b.dueDate);
            case "dueDateAsc":
              if (!a.dueDate) return 1;
              if (!b.dueDate) return -1;
              return new Date(b.dueDate) - new Date(a.dueDate);
            case "priority":
              const priorityOrder = { high: 3, medium: 2, low: 1 };
              return priorityOrder[b.priority] - priorityOrder[a.priority];
            case "priorityAsc":
              const priorityOrderAsc = { high: 3, medium: 2, low: 1 };
              return priorityOrderAsc[a.priority] - priorityOrderAsc[b.priority];
            case "title":
              return a.title.localeCompare(b.title);
            case "titleDesc":
              return b.title.localeCompare(a.title);
            default:
              return new Date(b.createdAt) - new Date(a.createdAt);
          }
        })
        .slice(this.startIndex, this.endIndex);
    },

    // 统计信息
    stats() {
      const total = this.filteredTasks.length;
      const completed = this.filteredTasks.filter((task) => task.status === "done").length;
      const today = new Date().toISOString().split("T")[0];
      const overdue = this.filteredTasks.filter(
        (task) => task.dueDate && task.dueDate < today && task.status !== "done"
      ).length;

      const priority = {
        high: this.filteredTasks.filter((task) => task.priority === "high").length,
        medium: this.filteredTasks.filter((task) => task.priority === "medium").length,
        low: this.filteredTasks.filter((task) => task.priority === "low").length,
      };

      return {
        total,
        completed,
        overdue,
        priority,
        completionRate: total > 0 ? Math.round((completed / total) * 100) : 0,
      };
    },

    // 总任务数
    totalTasks() {
      return this.tasks.length;
    },

    // 活跃的快速筛选标签
    activeQuickFilters() {
      const filters = [];

      if (this.statusFilter !== "all") {
        filters.push({
          type: "status",
          value: this.statusFilter,
          label: `状态: ${getStatusText(this.statusFilter)}`,
        });
      }

      if (this.priorityFilter !== "all") {
        filters.push({
          type: "priority",
          value: this.priorityFilter,
          label: `优先级: ${getPriorityText(this.priorityFilter)}`,
        });
      }

      if (this.searchQuery) {
        filters.push({
          type: "search",
          value: this.searchQuery,
          label: `搜索: ${this.searchQuery}`,
        });
      }

      return filters;
    },

    // 是否有活跃的筛选条件
    hasActiveFilters() {
      return (
        this.activeQuickFilters.length > 0 ||
        this.filters.createdAfter ||
        this.filters.createdBefore ||
        this.filters.completedAfter ||
        this.filters.completedBefore ||
        this.filters.tags.length > 0 ||
        this.filters.overdueOnly
      );
    },

    // 分页相关
    totalPages() {
      return Math.ceil(this.filteredTasks.length / this.pageSize);
    },

    startIndex() {
      return (this.currentPage - 1) * this.pageSize;
    },

    endIndex() {
      return Math.min(this.currentPage * this.pageSize, this.filteredTasks.length);
    },

    visiblePages() {
      const pages = [];
      const maxVisible = 5;

      if (this.totalPages <= maxVisible) {
        for (let i = 1; i <= this.totalPages; i++) {
          pages.push(i);
        }
      } else {
        let start = Math.max(1, this.currentPage - 2);
        let end = Math.min(this.totalPages, start + maxVisible - 1);

        if (end - start + 1 < maxVisible) {
          start = end - maxVisible + 1;
        }

        for (let i = start; i <= end; i++) {
          pages.push(i);
        }
      }

      return pages;
    },

    showEllipsis() {
      return this.totalPages > 5 && this.currentPage < this.totalPages - 2;
    },

    isAllSelected() {
      return this.selectedTasks.length === this.sortedTasks.length && this.sortedTasks.length > 0;
    },
  },
  watch: {
    filters: {
      handler() {
        this.currentPage = 1;
      },
      deep: true,
    },
    searchQuery() {
      this.currentPage = 1;
    },
    statusFilter() {
      this.currentPage = 1;
    },
    priorityFilter() {
      this.currentPage = 1;
    },
  },
  methods: {
    getStatusText,
    getPriorityText,
    getPriorityColor,

    // 搜索相关
    handleSearch() {
      // 搜索逻辑已在计算属性中处理
    },

    clearSearch() {
      this.searchQuery = "";
    },

    // 高级筛选相关
    toggleTagFilter(tag) {
      const index = this.filters.tags.indexOf(tag);
      if (index === -1) {
        this.filters.tags.push(tag);
      } else {
        this.filters.tags.splice(index, 1);
      }
    },

    applyAdvancedFilters() {
      this.showAdvancedFilters = false;
      this.currentPage = 1;
    },

    resetAdvancedFilters() {
      this.filters = {
        createdAfter: "",
        createdBefore: "",
        completedAfter: "",
        completedBefore: "",
        tags: [],
        overdueOnly: false,
      };
    },

    // 快速筛选相关
    removeQuickFilter(type, value) {
      switch (type) {
        case "status":
          this.statusFilter = "all";
          break;
        case "priority":
          this.priorityFilter = "all";
          break;
        case "search":
          this.searchQuery = "";
          break;
      }
    },

    clearAllFilters() {
      this.searchQuery = "";
      this.statusFilter = "all";
      this.priorityFilter = "all";
      this.resetAdvancedFilters();
      this.currentPage = 1;
    },

    // 批量操作
    toggleTaskSelection(taskId) {
      const index = this.selectedTasks.indexOf(taskId);
      if (index === -1) {
        this.selectedTasks.push(taskId);
      } else {
        this.selectedTasks.splice(index, 1);
      }
    },

    toggleSelectAll() {
      if (this.isAllSelected) {
        this.selectedTasks = [];
      } else {
        this.selectedTasks = this.sortedTasks.map((task) => task.id);
      }
    },

    markSelectedAsDone() {
      const tasksToUpdate = this.tasks
        .filter((task) => this.selectedTasks.includes(task.id) && task.status !== "done")
        .map((task) => ({
          ...task,
          status: TaskStatus.DONE,
          updatedAt: new Date().toISOString(),
          completedAt: new Date().toISOString(),
        }));

      this.$emit("bulk-update", tasksToUpdate);
      this.selectedTasks = [];
    },

    deleteSelectedTasks() {
      if (confirm(`确定要删除选中的 ${this.selectedTasks.length} 个任务吗？`)) {
        this.$emit("bulk-delete", this.selectedTasks);
        this.selectedTasks = [];
      }
    },

    clearSelection() {
      this.selectedTasks = [];
    },

    // 分页相关
    prevPage() {
      if (this.currentPage > 1) {
        this.currentPage--;
        this.scrollToTop();
      }
    },

    nextPage() {
      if (this.currentPage < this.totalPages) {
        this.currentPage++;
        this.scrollToTop();
      }
    },

    goToPage(page) {
      this.currentPage = page;
      this.scrollToTop();
    },

    scrollToTop() {
      window.scrollTo({ top: 0, behavior: "smooth" });
    },
  },
};
</script>

<style scoped>
.task-list-container {
  position: relative;
}

/* 高级筛选面板 */
.advanced-filters {
  background: white;
  border-radius: 12px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
  margin-bottom: 1.5rem;
  max-height: 0;
  overflow: hidden;
  transition: max-height 0.3s ease;
}

.advanced-filters.expanded {
  max-height: 500px;
  padding: 1.5rem;
}

.filters-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.5rem;
  padding-bottom: 1rem;
  border-bottom: 2px solid #f3f4f6;
}

.filters-header h3 {
  margin: 0;
  font-size: 1.25rem;
  color: #1f2937;
}

.close-filters {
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
  transition: background-color 0.2s;
}

.close-filters:hover {
  background-color: #f3f4f6;
  color: #374151;
}

.filters-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 1.5rem;
  margin-bottom: 1.5rem;
}

.date-range {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.date-input {
  flex: 1;
  padding: 0.5rem;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  font-size: 0.875rem;
}

.tag-filters {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.tag-option {
  padding: 0.25rem 0.75rem;
  background: #f3f4f6;
  border-radius: 15px;
  font-size: 0.875rem;
  color: #4b5563;
  cursor: pointer;
  transition: all 0.2s;
  border: 1px solid transparent;
}

.tag-option:hover {
  background: #e5e7eb;
}

.tag-option.selected {
  background: #4f46e5;
  color: white;
  border-color: #4f46e5;
}

.toggle-switch.small {
  width: 40px;
  height: 24px;
}

.toggle-switch.small .toggle-slider:before {
  width: 16px;
  height: 16px;
}

.filters-actions {
  display: flex;
  justify-content: flex-end;
  gap: 1rem;
  padding-top: 1.5rem;
  border-top: 1px solid #e5e7eb;
}

/* 主筛选控件 */
.task-list-controls {
  background: white;
  padding: 1.5rem;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  margin-bottom: 1.5rem;
}

.controls-top {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  margin-bottom: 1.5rem;
}

.search-box {
  position: relative;
  display: flex;
  align-items: center;
}

.search-input {
  flex: 1;
  padding: 0.875rem 3rem 0.875rem 1rem;
  border: 2px solid #e5e7eb;
  border-radius: 8px;
  font-size: 1rem;
  transition: all 0.3s;
}

.search-input:focus {
  outline: none;
  border-color: #4f46e5;
  box-shadow: 0 0 0 3px rgba(79, 70, 229, 0.1);
}

.search-btn {
  position: absolute;
  right: 0.5rem;
  background: none;
  border: none;
  cursor: pointer;
  font-size: 1.25rem;
  color: #6b7280;
  padding: 0.5rem;
}

.search-clear {
  position: absolute;
  right: 3rem;
  cursor: pointer;
  color: #9ca3af;
  font-size: 1.5rem;
  width: 24px;
  height: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: color 0.2s;
}

.search-clear:hover {
  color: #ef4444;
}

.quick-filters {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.filter-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.active-filter-tag {
  display: inline-flex;
  align-items: center;
  gap: 0.25rem;
  padding: 0.25rem 0.75rem;
  background: #f3f4f6;
  border-radius: 15px;
  font-size: 0.875rem;
  color: #4b5563;
  cursor: pointer;
  transition: all 0.2s;
}

.active-filter-tag:hover {
  background: #e5e7eb;
}

.remove-filter {
  font-size: 1.25rem;
  line-height: 1;
  margin-left: 0.25rem;
}

.advanced-filters-toggle {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem 1rem;
  background: #f8fafc;
  border: 1px solid #e5e7eb;
  border-radius: 6px;
  color: #4b5563;
  font-size: 0.875rem;
  cursor: pointer;
  transition: all 0.2s;
}

.advanced-filters-toggle:hover {
  background: #f1f5f9;
  border-color: #d1d5db;
}

.toggle-icon {
  font-size: 0.75rem;
  transition: transform 0.2s;
}

.advanced-filters-toggle.active .toggle-icon {
  transform: rotate(180deg);
}

.controls-bottom {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 1rem;
  padding-top: 1rem;
  border-top: 1px solid #e5e7eb;
}

.sort-options,
.view-options {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.sort-select {
  padding: 0.5rem;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  font-size: 0.875rem;
  background-color: white;
  cursor: pointer;
}

.view-btn {
  width: 36px;
  height: 36px;
  border: 1px solid #d1d5db;
  background: white;
  border-radius: 6px;
  cursor: pointer;
  font-size: 1rem;
  color: #4b5563;
  transition: all 0.2s;
}

.view-btn:hover {
  background: #f3f4f6;
  border-color: #9ca3af;
}

.view-btn.active {
  background: #4f46e5;
  color: white;
  border-color: #4f46e5;
}

.bulk-actions {
  display: flex;
  align-items: center;
  gap: 1rem;
  background: #f8fafc;
  padding: 0.75rem 1rem;
  border-radius: 8px;
  border: 1px solid #e5e7eb;
}

.selected-count {
  font-size: 0.875rem;
  color: #4b5563;
  font-weight: 500;
}

.bulk-action-btn {
  padding: 0.5rem 0.75rem;
  background: white;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  font-size: 0.875rem;
  color: #374151;
  cursor: pointer;
  transition: all 0.2s;
}

.bulk-action-btn:hover {
  background: #f9fafb;
  border-color: #9ca3af;
}

/* 任务统计摘要 */
.task-summary {
  display: flex;
  flex-wrap: wrap;
  gap: 1.5rem;
  padding: 1rem;
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
  margin-bottom: 1.5rem;
}

.summary-item {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.summary-label {
  font-size: 0.875rem;
  color: #6b7280;
}

.summary-value {
  font-weight: 600;
  color: #1f2937;
}

.summary-value.overdue {
  color: #ef4444;
}

.priority-distribution {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.priority-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  display: inline-block;
}

.priority-dot.high {
  background-color: #ef4444;
}

.priority-dot.medium {
  background-color: #f59e0b;
}

.priority-dot.low {
  background-color: #10b981;
}

/* 任务列表视图 */
.task-list.view-list {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.task-list.view-grid .task-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 1rem;
}

.task-list.view-compact .task-table {
  background: white;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
}

.table-header {
  display: grid;
  grid-template-columns: 50px 1fr 100px 100px 120px 100px;
  padding: 1rem;
  background: #f8fafc;
  font-weight: 600;
  color: #374151;
  font-size: 0.875rem;
  border-bottom: 1px solid #e5e7eb;
}

.table-col {
  padding: 0.5rem;
}

.select-col {
  display: flex;
  align-items: center;
  justify-content: center;
}

/* 空状态 */
.empty-state {
  text-align: center;
  padding: 4rem 2rem;
  background: white;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
}

.empty-icon {
  font-size: 4rem;
  margin-bottom: 1.5rem;
  opacity: 0.3;
}

.empty-state h3 {
  color: #1f2937;
  margin-bottom: 0.75rem;
}

.empty-state p {
  color: #6b7280;
  margin-bottom: 1.5rem;
  max-width: 400px;
  margin-left: auto;
  margin-right: auto;
}

.empty-actions {
  display: flex;
  gap: 1rem;
  justify-content: center;
}

/* 分页控件 */
.pagination {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 1rem;
  padding: 1.5rem;
  background: white;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  margin-top: 1.5rem;
}

.pagination-info {
  font-size: 0.875rem;
  color: #6b7280;
}

.pagination-controls {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.pagination-btn {
  padding: 0.5rem 1rem;
  background: white;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  font-size: 0.875rem;
  color: #374151;
  cursor: pointer;
  transition: all 0.2s;
}

.pagination-btn:hover:not(:disabled) {
  background: #f3f4f6;
  border-color: #9ca3af;
}

.pagination-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.page-numbers {
  display: flex;
  align-items: center;
  gap: 0.25rem;
}

.page-btn {
  min-width: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: white;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  font-size: 0.875rem;
  color: #374151;
  cursor: pointer;
  transition: all 0.2s;
}

.page-btn:hover {
  background: #f3f4f6;
  border-color: #9ca3af;
}

.page-btn.active {
  background: #4f46e5;
  color: white;
  border-color: #4f46e5;
}

.page-size {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.page-size-select {
  padding: 0.5rem;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  font-size: 0.875rem;
  background-color: white;
  cursor: pointer;
}

/* 响应式设计 */
@media (max-width: 1024px) {
  .filters-grid {
    grid-template-columns: 1fr;
  }

  .table-header {
    grid-template-columns: 40px 1fr 80px 80px 100px 80px;
  }
}

@media (max-width: 768px) {
  .controls-bottom {
    flex-direction: column;
    align-items: stretch;
  }

  .bulk-actions {
    flex-wrap: wrap;
  }

  .pagination {
    flex-direction: column;
    align-items: stretch;
    text-align: center;
  }

  .table-header {
    grid-template-columns: 40px 1fr 70px 70px;
  }

  .date-col,
  .actions-col {
    display: none;
  }
}

@media (max-width: 640px) {
  .advanced-filters {
    padding: 1rem;
  }

  .task-list-controls {
    padding: 1rem;
  }

  .task-summary {
    flex-direction: column;
    gap: 0.75rem;
  }

  .empty-actions {
    flex-direction: column;
  }
}
</style>
