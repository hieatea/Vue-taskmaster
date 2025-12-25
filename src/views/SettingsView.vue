<template>
  <div class="stats-view">
    <div class="stats-header">
      <h1>任务数据统计</h1>
      <p class="stats-subtitle">全面了解你的任务完成情况和工作效率</p>
    </div>

    <!-- 关键指标卡片 -->
    <div class="key-metrics">
      <div class="metric-card primary">
        <div class="metric-icon">📋</div>
        <div class="metric-content">
          <div class="metric-value">{{ stats.total }}</div>
          <div class="metric-label">总任务数</div>
        </div>
        <div class="metric-trend" :class="getTrendClass('total')">
          {{ getTrendIcon("total") }} {{ getTrendValue("total") }}%
        </div>
      </div>

      <div class="metric-card success">
        <div class="metric-icon">✅</div>
        <div class="metric-content">
          <div class="metric-value">{{ stats.completed }}</div>
          <div class="metric-label">已完成</div>
        </div>
        <div class="metric-trend" :class="getTrendClass('completed')">
          {{ getTrendIcon("completed") }} {{ getTrendValue("completed") }}%
        </div>
      </div>

      <div class="metric-card warning">
        <div class="metric-icon">🔄</div>
        <div class="metric-content">
          <div class="metric-value">{{ stats.inProgress }}</div>
          <div class="metric-label">进行中</div>
        </div>
        <div class="metric-trend" :class="getTrendClass('inProgress')">
          {{ getTrendIcon("inProgress") }} {{ getTrendValue("inProgress") }}%
        </div>
      </div>

      <div class="metric-card danger">
        <div class="metric-icon">⏳</div>
        <div class="metric-content">
          <div class="metric-value">{{ stats.overdue }}</div>
          <div class="metric-label">已逾期</div>
        </div>
        <div class="metric-trend" :class="getTrendClass('overdue')">
          {{ getTrendIcon("overdue") }} {{ getTrendValue("overdue") }}%
        </div>
      </div>
    </div>

    <!-- 图表区域 -->
    <Charts :tasks="tasks" />

    <!-- 详细统计表格 -->
    <div class="detailed-stats">
      <div class="stats-section">
        <h2>任务优先级分析</h2>
        <div class="priority-analysis">
          <div class="priority-item high">
            <div class="priority-info">
              <div class="priority-name">高优先级</div>
              <div class="priority-count">{{ stats.priority.high }}</div>
              <div class="priority-percentage">{{ getPercentage(stats.priority.high) }}%</div>
            </div>
            <div class="priority-bar">
              <div
                class="bar-fill"
                :style="{ width: getPercentage(stats.priority.high) + '%' }"
              ></div>
            </div>
          </div>

          <div class="priority-item medium">
            <div class="priority-info">
              <div class="priority-name">中优先级</div>
              <div class="priority-count">{{ stats.priority.medium }}</div>
              <div class="priority-percentage">{{ getPercentage(stats.priority.medium) }}%</div>
            </div>
            <div class="priority-bar">
              <div
                class="bar-fill"
                :style="{ width: getPercentage(stats.priority.medium) + '%' }"
              ></div>
            </div>
          </div>

          <div class="priority-item low">
            <div class="priority-info">
              <div class="priority-name">低优先级</div>
              <div class="priority-count">{{ stats.priority.low }}</div>
              <div class="priority-percentage">{{ getPercentage(stats.priority.low) }}%</div>
            </div>
            <div class="priority-bar">
              <div
                class="bar-fill"
                :style="{ width: getPercentage(stats.priority.low) + '%' }"
              ></div>
            </div>
          </div>
        </div>
      </div>

      <div class="stats-section">
        <h2>任务状态分布</h2>
        <div class="status-distribution">
          <div class="status-item todo">
            <div class="status-icon">⏳</div>
            <div class="status-info">
              <div class="status-name">待办</div>
              <div class="status-count">{{ stats.todo }}</div>
            </div>
            <div class="status-percentage">{{ getPercentage(stats.todo) }}%</div>
          </div>

          <div class="status-item in-progress">
            <div class="status-icon">🔄</div>
            <div class="status-info">
              <div class="status-name">进行中</div>
              <div class="status-count">{{ stats.inProgress }}</div>
            </div>
            <div class="status-percentage">{{ getPercentage(stats.inProgress) }}%</div>
          </div>

          <div class="status-item done">
            <div class="status-icon">✅</div>
            <div class="status-info">
              <div class="status-name">已完成</div>
              <div class="status-count">{{ stats.done }}</div>
            </div>
            <div class="status-percentage">{{ getPercentage(stats.done) }}%</div>
          </div>
        </div>
      </div>
    </div>

    <!-- 效率分析 -->
    <div class="efficiency-analysis">
      <h2>工作效率分析</h2>
      <div class="efficiency-metrics">
        <div class="efficiency-card">
          <div class="efficiency-icon">⚡</div>
          <div class="efficiency-content">
            <div class="efficiency-value">{{ efficiency.completionRate }}%</div>
            <div class="efficiency-label">任务完成率</div>
            <div class="efficiency-description">已完成任务占总任务的比例</div>
          </div>
        </div>

        <div class="efficiency-card">
          <div class="efficiency-icon">📈</div>
          <div class="efficiency-content">
            <div class="efficiency-value">{{ efficiency.avgCompletionTime }}</div>
            <div class="efficiency-label">平均完成时间</div>
            <div class="efficiency-description">从创建到完成的平均天数</div>
          </div>
        </div>

        <div class="efficiency-card">
          <div class="efficiency-icon">🎯</div>
          <div class="efficiency-content">
            <div class="efficiency-value">{{ efficiency.dailyCompletion }}</div>
            <div class="efficiency-label">日均完成数</div>
            <div class="efficiency-description">最近7天平均每天完成的任务数</div>
          </div>
        </div>

        <div class="efficiency-card">
          <div class="efficiency-icon">⏱️</div>
          <div class="efficiency-content">
            <div class="efficiency-value">{{ efficiency.onTimeRate }}%</div>
            <div class="efficiency-label">准时完成率</div>
            <div class="efficiency-description">在截止日期前完成的任务比例</div>
          </div>
        </div>
      </div>
    </div>

    <!-- 导出报告 -->
    <div class="export-section">
      <h2>数据报告</h2>
      <div class="export-options">
        <button class="export-btn" @click="exportPDF">
          <span class="export-icon">📄</span>
          <span>导出PDF报告</span>
        </button>
        <button class="export-btn" @click="exportCSV">
          <span class="export-icon">📊</span>
          <span>导出CSV数据</span>
        </button>
        <button class="export-btn" @click="shareReport">
          <span class="export-icon">🔗</span>
          <span>分享报告</span>
        </button>
      </div>
    </div>
  </div>
</template>

<script>
import { loadTasksFromStorage, getTasksStats } from "@/utils/storage";
import Charts from "@/components/Charts.vue";

export default {
  name: "StatsView",
  components: {
    Charts,
  },
  data() {
    return {
      tasks: [],
      stats: {
        total: 0,
        completed: 0,
        inProgress: 0,
        todo: 0,
        overdue: 0,
        priority: {
          high: 0,
          medium: 0,
          low: 0,
        },
        completionRate: 0,
      },
      efficiency: {
        completionRate: 0,
        avgCompletionTime: "0天",
        dailyCompletion: "0",
        onTimeRate: 0,
      },
      previousStats: {
        total: 0,
        completed: 0,
        inProgress: 0,
        overdue: 0,
      },
    };
  },
  created() {
    this.loadTasks();
    this.calculateEfficiency();
    this.loadPreviousStats();
  },
  methods: {
    loadTasks() {
      this.tasks = loadTasksFromStorage();
      this.stats = getTasksStats(this.tasks);
    },

    loadPreviousStats() {
      // 这里可以加载历史统计数据进行对比
      // 简化实现：使用随机数据
      this.previousStats = {
        total: Math.max(0, this.stats.total - 5),
        completed: Math.max(0, this.stats.completed - 3),
        inProgress: Math.max(0, this.stats.inProgress - 1),
        overdue: Math.max(0, this.stats.overdue - 1),
      };
    },

    calculateEfficiency() {
      const tasks = this.tasks;
      const completedTasks = tasks.filter((task) => task.status === "done");

      // 计算平均完成时间
      let totalDays = 0;
      completedTasks.forEach((task) => {
        if (task.createdAt && task.completedAt) {
          const created = new Date(task.createdAt);
          const completed = new Date(task.completedAt);
          const days = Math.ceil((completed - created) / (1000 * 60 * 60 * 24));
          totalDays += days;
        }
      });

      const avgDays = completedTasks.length > 0 ? Math.round(totalDays / completedTasks.length) : 0;

      // 计算日均完成数（最近7天）
      const today = new Date();
      const sevenDaysAgo = new Date(today);
      sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

      const recentCompletions = completedTasks.filter((task) => {
        if (!task.completedAt) return false;
        const completedDate = new Date(task.completedAt);
        return completedDate >= sevenDaysAgo;
      }).length;

      const dailyAvg = Math.round(recentCompletions / 7);

      // 计算准时完成率
      const tasksWithDeadline = tasks.filter((task) => task.dueDate);
      const onTimeTasks = tasksWithDeadline.filter((task) => {
        if (!task.completedAt || !task.dueDate) return false;
        const completed = new Date(task.completedAt);
        const deadline = new Date(task.dueDate);
        return completed <= deadline;
      }).length;

      const onTimeRate =
        tasksWithDeadline.length > 0
          ? Math.round((onTimeTasks / tasksWithDeadline.length) * 100)
          : 0;

      this.efficiency = {
        completionRate: this.stats.completionRate,
        avgCompletionTime: avgDays > 0 ? `${avgDays}天` : "无数据",
        dailyCompletion: dailyAvg.toString(),
        onTimeRate: onTimeRate,
      };
    },

    getPercentage(count) {
      const total = this.stats.total || 1;
      return Math.round((count / total) * 100);
    },

    getTrendValue(type) {
      const current = this.stats[type];
      const previous = this.previousStats[type];

      if (previous === 0) return current > 0 ? 100 : 0;

      const change = ((current - previous) / previous) * 100;
      return Math.round(Math.abs(change));
    },

    getTrendClass(type) {
      const current = this.stats[type];
      const previous = this.previousStats[type];

      if (current > previous) return "trend-up";
      if (current < previous) return "trend-down";
      return "trend-neutral";
    },

    getTrendIcon(type) {
      const current = this.stats[type];
      const previous = this.previousStats[type];

      if (current > previous) return "↑";
      if (current < previous) return "↓";
      return "→";
    },

    exportPDF() {
      this.showToast("PDF报告生成中...", "info");
      // 实际实现需要集成PDF生成库
    },

    exportCSV() {
      const headers = ["标题", "状态", "优先级", "创建时间", "截止日期", "完成时间"];
      const rows = this.tasks.map((task) => [
        task.title,
        this.getStatusText(task.status),
        this.getPriorityText(task.priority),
        task.createdAt,
        task.dueDate || "",
        task.completedAt || "",
      ]);

      const csvContent = [headers, ...rows]
        .map((row) => row.map((cell) => `"${cell}"`).join(","))
        .join("\n");

      const blob = new Blob(["\uFEFF" + csvContent], { type: "text/csv;charset=utf-8;" });
      const link = document.createElement("a");
      link.href = URL.createObjectURL(blob);
      link.download = `任务统计_${new Date().toISOString().split("T")[0]}.csv`;
      link.click();

      this.showToast("CSV文件已导出", "success");
    },

    shareReport() {
      if (navigator.share) {
        navigator.share({
          title: "任务统计报告",
          text: `我完成了${this.stats.completed}个任务，完成率为${this.stats.completionRate}%！`,
          url: window.location.href,
        });
      } else {
        this.showToast("复制链接到剪贴板", "info");
        navigator.clipboard.writeText(window.location.href);
      }
    },

    getStatusText(status) {
      const statusMap = {
        todo: "待办",
        "in-progress": "进行中",
        done: "已完成",
      };
      return statusMap[status] || status;
    },

    getPriorityText(priority) {
      const priorityMap = {
        low: "低",
        medium: "中",
        high: "高",
      };
      return priorityMap[priority] || priority;
    },

    showToast(message, type) {
      const toast = document.createElement("div");
      toast.className = `toast toast-${type}`;
      toast.textContent = message;

      document.body.appendChild(toast);

      setTimeout(() => {
        toast.classList.add("show");
      }, 10);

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
.stats-view {
  padding: 1rem;
}

.stats-header {
  text-align: center;
  margin-bottom: 2rem;
  padding: 2rem;
  background: linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%);
  color: white;
  border-radius: 20px;
}

.stats-header h1 {
  font-size: 2.5rem;
  font-weight: 700;
  margin-bottom: 0.5rem;
  background: linear-gradient(to right, #ffffff, #c7d2fe);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}

.stats-subtitle {
  font-size: 1rem;
  opacity: 0.9;
  color: rgba(255, 255, 255, 0.8);
  max-width: 600px;
  margin: 0 auto;
}

/* 关键指标卡片 */
.key-metrics {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 1.5rem;
  margin-bottom: 2rem;
}

.metric-card {
  background: white;
  border-radius: 16px;
  padding: 1.5rem;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
  position: relative;
  overflow: hidden;
  transition: transform 0.3s;
}

.metric-card:hover {
  transform: translateY(-5px);
}

.metric-card::before {
  content: "";
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 4px;
}

.metric-card.primary::before {
  background: linear-gradient(90deg, #4f46e5, #7c3aed);
}

.metric-card.success::before {
  background: linear-gradient(90deg, #10b981, #34d399);
}

.metric-card.warning::before {
  background: linear-gradient(90deg, #f59e0b, #fbbf24);
}

.metric-card.danger::before {
  background: linear-gradient(90deg, #ef4444, #f87171);
}

.metric-icon {
  font-size: 2.5rem;
  margin-bottom: 1rem;
}

.metric-content {
  margin-bottom: 0.5rem;
}

.metric-value {
  font-size: 2.5rem;
  font-weight: 700;
  color: #1f2937;
  line-height: 1;
  margin-bottom: 0.25rem;
}

.metric-label {
  font-size: 0.875rem;
  color: #6b7280;
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.metric-trend {
  position: absolute;
  top: 1rem;
  right: 1rem;
  padding: 0.25rem 0.5rem;
  border-radius: 12px;
  font-size: 0.75rem;
  font-weight: 600;
}

.trend-up {
  background: #d1fae5;
  color: #065f46;
}

.trend-down {
  background: #fee2e2;
  color: #991b1b;
}

.trend-neutral {
  background: #f3f4f6;
  color: #4b5563;
}

/* 详细统计表格 */
.detailed-stats {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(400px, 1fr));
  gap: 2rem;
  margin-bottom: 2rem;
}

.stats-section {
  background: white;
  border-radius: 16px;
  padding: 1.5rem;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
}

.stats-section h2 {
  font-size: 1.25rem;
  color: #1f2937;
  margin-bottom: 1.5rem;
  padding-bottom: 0.75rem;
  border-bottom: 2px solid #f3f4f6;
}

.priority-analysis,
.status-distribution {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.priority-item,
.status-item {
  display: grid;
  grid-template-columns: 100px 1fr 60px;
  align-items: center;
  gap: 1rem;
  padding: 0.75rem;
  border-radius: 8px;
  background: #f9fafb;
}

.priority-info,
.status-info {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.priority-name,
.status-name {
  font-weight: 500;
  color: #1f2937;
}

.priority-count,
.status-count {
  font-size: 0.875rem;
  color: #6b7280;
}

.priority-bar {
  height: 8px;
  background: #e5e7eb;
  border-radius: 4px;
  overflow: hidden;
}

.priority-item.high .bar-fill {
  background: linear-gradient(90deg, #fee2e2, #ef4444);
}

.priority-item.medium .bar-fill {
  background: linear-gradient(90deg, #fef3c7, #f59e0b);
}

.priority-item.low .bar-fill {
  background: linear-gradient(90deg, #d1fae5, #10b981);
}

.priority-percentage,
.status-percentage {
  font-weight: 600;
  text-align: right;
  min-width: 60px;
}

.priority-item.high .priority-percentage {
  color: #ef4444;
}

.priority-item.medium .priority-percentage {
  color: #f59e0b;
}

.priority-item.low .priority-percentage {
  color: #10b981;
}

.status-item {
  grid-template-columns: 40px 1fr 60px;
}

.status-icon {
  font-size: 1.5rem;
  text-align: center;
}

.status-item.todo .status-percentage {
  color: #6b7280;
}

.status-item.in-progress .status-percentage {
  color: #3b82f6;
}

.status-item.done .status-percentage {
  color: #10b981;
}

/* 效率分析 */
.efficiency-analysis {
  background: white;
  border-radius: 16px;
  padding: 1.5rem;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
  margin-bottom: 2rem;
}

.efficiency-analysis h2 {
  font-size: 1.25rem;
  color: #1f2937;
  margin-bottom: 1.5rem;
  padding-bottom: 0.75rem;
  border-bottom: 2px solid #f3f4f6;
}

.efficiency-metrics {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 1.5rem;
}

.efficiency-card {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 1.5rem;
  background: #f8fafc;
  border-radius: 12px;
  transition: all 0.3s;
}

.efficiency-card:hover {
  background: #f1f5f9;
  transform: translateY(-2px);
}

.efficiency-icon {
  font-size: 2rem;
  width: 60px;
  height: 60px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: white;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
}

.efficiency-content {
  flex: 1;
}

.efficiency-value {
  font-size: 1.75rem;
  font-weight: 700;
  color: #1f2937;
  margin-bottom: 0.25rem;
}

.efficiency-label {
  font-weight: 600;
  color: #4b5563;
  margin-bottom: 0.25rem;
}

.efficiency-description {
  font-size: 0.875rem;
  color: #6b7280;
}

/* 导出报告 */
.export-section {
  background: white;
  border-radius: 16px;
  padding: 1.5rem;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
}

.export-section h2 {
  font-size: 1.25rem;
  color: #1f2937;
  margin-bottom: 1.5rem;
  padding-bottom: 0.75rem;
  border-bottom: 2px solid #f3f4f6;
}

.export-options {
  display: flex;
  gap: 1rem;
  flex-wrap: wrap;
}

.export-btn {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.75rem 1.5rem;
  background: linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%);
  color: white;
  border: none;
  border-radius: 8px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s;
}

.export-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 25px rgba(79, 70, 229, 0.3);
}

.export-icon {
  font-size: 1.25rem;
}

@media (max-width: 768px) {
  .key-metrics {
    grid-template-columns: 1fr;
  }

  .detailed-stats {
    grid-template-columns: 1fr;
  }

  .efficiency-metrics {
    grid-template-columns: 1fr;
  }

  .export-options {
    flex-direction: column;
  }

  .export-btn {
    width: 100%;
    justify-content: center;
  }
}

@media (max-width: 640px) {
  .stats-header {
    padding: 1.5rem;
  }

  .stats-header h1 {
    font-size: 2rem;
  }

  .priority-item,
  .status-item {
    grid-template-columns: 1fr;
    gap: 0.5rem;
  }

  .priority-percentage,
  .status-percentage {
    text-align: left;
  }
}
</style>
