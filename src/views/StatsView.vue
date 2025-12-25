<template>
  <div class="stats-view">
    <h2>任务数据统计</h2>

    <div class="stats-grid">
      <div class="stat-card">
        <div class="stat-icon">📋</div>
        <div class="stat-value">{{ stats.total }}</div>
        <div class="stat-label">总任务数</div>
      </div>
      <div class="stat-card">
        <div class="stat-icon">✅</div>
        <div class="stat-value">{{ stats.done }}</div>
        <div class="stat-label">已完成</div>
      </div>
      <div class="stat-card">
        <div class="stat-icon">🔄</div>
        <div class="stat-value">{{ stats.inProgress }}</div>
        <div class="stat-label">进行中</div>
      </div>
      <div class="stat-card">
        <div class="stat-icon">⏳</div>
        <div class="stat-value">{{ stats.todo }}</div>
        <div class="stat-label">待办</div>
      </div>
    </div>

    <div class="stats-charts">
      <div class="chart-card">
        <h3>任务完成率</h3>
        <div class="completion-chart">
          <div class="chart-circle">
            <div class="circle-progress" :style="circleStyle"></div>
            <div class="circle-text">
              <span class="percentage">{{ stats.completionRate }}%</span>
              <span class="percentage-label">完成率</span>
            </div>
          </div>
          <div class="chart-legend">
            <div class="legend-item">
              <span class="legend-color" style="background-color: #10b981"></span>
              <span>已完成 {{ stats.done }}</span>
            </div>
            <div class="legend-item">
              <span class="legend-color" style="background-color: #6b7280"></span>
              <span>未完成 {{ stats.total - stats.done }}</span>
            </div>
          </div>
        </div>
      </div>

      <div class="chart-card">
        <h3>任务优先级分布</h3>
        <div class="priority-chart">
          <div class="priority-bars">
            <div class="priority-bar high">
              <div class="bar-fill" :style="{ width: getPriorityPercentage('high') + '%' }"></div>
              <div class="bar-label">高</div>
              <div class="bar-value">{{ getPriorityCount("high") }}</div>
            </div>
            <div class="priority-bar medium">
              <div class="bar-fill" :style="{ width: getPriorityPercentage('medium') + '%' }"></div>
              <div class="bar-label">中</div>
              <div class="bar-value">{{ getPriorityCount("medium") }}</div>
            </div>
            <div class="priority-bar low">
              <div class="bar-fill" :style="{ width: getPriorityPercentage('low') + '%' }"></div>
              <div class="bar-label">低</div>
              <div class="bar-value">{{ getPriorityCount("low") }}</div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div class="recent-tasks">
      <h3>近期任务</h3>
      <div v-if="recentTasks.length > 0" class="recent-list">
        <div v-for="task in recentTasks" :key="task.id" class="recent-task-item">
          <div
            class="task-status-indicator"
            :style="{ backgroundColor: getStatusColor(task.status) }"
          ></div>
          <div class="task-info">
            <div class="task-title">{{ task.title }}</div>
            <div class="task-meta">
              <span class="priority" :style="{ color: getPriorityColor(task.priority) }">
                {{ getPriorityText(task.priority) }}优先级
              </span>
              <span class="date">{{ formatDate(task.updatedAt) }}</span>
            </div>
          </div>
        </div>
      </div>
      <div v-else class="empty-recent">
        <p>暂无近期任务</p>
      </div>
    </div>
  </div>
</template>

<script>
import { loadTasksFromStorage, getTasksStats } from "@/utils/storage";
import { getStatusColor, getPriorityColor, getPriorityText } from "@/utils/taskModel";

export default {
  name: "StatsView",
  data() {
    return {
      tasks: [],
      stats: {
        total: 0,
        done: 0,
        inProgress: 0,
        todo: 0,
        completionRate: 0,
      },
    };
  },
  computed: {
    circleStyle() {
      const circumference = 2 * Math.PI * 60;
      const offset = circumference - (this.stats.completionRate / 100) * circumference;
      return {
        "--circumference": circumference,
        "--offset": offset,
      };
    },

    recentTasks() {
      return [...this.tasks]
        .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt))
        .slice(0, 5);
    },
  },
  created() {
    this.loadTasks();
    this.updateStats();
  },
  methods: {
    loadTasks() {
      this.tasks = loadTasksFromStorage();
    },

    updateStats() {
      this.stats = getTasksStats(this.tasks);
    },

    getPriorityColor,
    getPriorityText,
    getStatusColor,

    getPriorityCount(priority) {
      return this.tasks.filter((task) => task.priority === priority).length;
    },

    getPriorityPercentage(priority) {
      if (this.stats.total === 0) return 0;
      const count = this.getPriorityCount(priority);
      return Math.round((count / this.stats.total) * 100);
    },

    formatDate(dateString) {
      const date = new Date(dateString);
      const now = new Date();
      const diffTime = Math.abs(now - date);
      const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

      if (diffDays === 0) {
        return "今天";
      } else if (diffDays === 1) {
        return "昨天";
      } else if (diffDays < 7) {
        return `${diffDays}天前`;
      } else {
        return `${date.getMonth() + 1}月${date.getDate()}日`;
      }
    },
  },
};
</script>

<style scoped>
.stats-view {
  padding: 1rem;
}

.stats-view h2 {
  margin-bottom: 2rem;
  color: #1f2937;
  font-size: 1.75rem;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 1.5rem;
  margin-bottom: 2.5rem;
}

.stat-card {
  background: white;
  padding: 2rem;
  border-radius: 12px;
  text-align: center;
  box-shadow: 0 5px 15px rgba(0, 0, 0, 0.1);
  transition: transform 0.3s;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.stat-card:hover {
  transform: translateY(-5px);
}

.stat-icon {
  font-size: 2.5rem;
  margin-bottom: 1rem;
}

.stat-value {
  font-size: 2.5rem;
  font-weight: bold;
  color: #667eea;
  margin-bottom: 0.5rem;
}

.stat-label {
  color: #6b7280;
  font-size: 1rem;
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.stats-charts {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 2rem;
  margin-bottom: 3rem;
}

.chart-card {
  background: white;
  padding: 2rem;
  border-radius: 12px;
  box-shadow: 0 5px 15px rgba(0, 0, 0, 0.1);
}

.chart-card h3 {
  margin: 0 0 1.5rem 0;
  color: #1f2937;
  font-size: 1.25rem;
}

.completion-chart {
  display: flex;
  align-items: center;
  gap: 2rem;
}

.chart-circle {
  position: relative;
  width: 120px;
  height: 120px;
}

.circle-progress {
  width: 100%;
  height: 100%;
  border-radius: 50%;
  background: conic-gradient(
    #10b981 0% calc(var(--circumference) * var(--completion-rate)),
    #e5e7eb calc(var(--circumference) * var(--completion-rate)) 100%
  );
  position: relative;
}

.circle-progress::after {
  content: "";
  position: absolute;
  top: 8px;
  left: 8px;
  right: 8px;
  bottom: 8px;
  background: white;
  border-radius: 50%;
}

.circle-text {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  text-align: center;
  z-index: 1;
}

.percentage {
  display: block;
  font-size: 1.5rem;
  font-weight: bold;
  color: #1f2937;
}

.percentage-label {
  font-size: 0.875rem;
  color: #6b7280;
}

.chart-legend {
  flex: 1;
}

.legend-item {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  margin-bottom: 0.75rem;
  font-size: 0.875rem;
  color: #4b5563;
}

.legend-color {
  width: 12px;
  height: 12px;
  border-radius: 50%;
}

.priority-chart {
  padding: 1rem 0;
}

.priority-bars {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.priority-bar {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.bar-fill {
  height: 24px;
  border-radius: 12px;
  min-width: 0;
  transition: width 1s ease;
}

.priority-bar.high .bar-fill {
  background: linear-gradient(90deg, #fee2e2, #ef4444);
}

.priority-bar.medium .bar-fill {
  background: linear-gradient(90deg, #fef3c7, #f59e0b);
}

.priority-bar.low .bar-fill {
  background: linear-gradient(90deg, #d1fae5, #10b981);
}

.bar-label {
  min-width: 40px;
  font-weight: 500;
  color: #374151;
}

.bar-value {
  font-weight: bold;
  color: #667eea;
}

.recent-tasks {
  background: white;
  padding: 2rem;
  border-radius: 12px;
  box-shadow: 0 5px 15px rgba(0, 0, 0, 0.1);
}

.recent-tasks h3 {
  margin: 0 0 1.5rem 0;
  color: #1f2937;
  font-size: 1.25rem;
}

.recent-list {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.recent-task-item {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 1rem;
  background: #f8fafc;
  border-radius: 8px;
  transition: background-color 0.2s;
}

.recent-task-item:hover {
  background: #f1f5f9;
}

.task-status-indicator {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  flex-shrink: 0;
}

.task-info {
  flex: 1;
  min-width: 0;
}

.task-title {
  font-weight: 500;
  color: #1f2937;
  margin-bottom: 0.25rem;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.task-meta {
  display: flex;
  gap: 1rem;
  font-size: 0.875rem;
  color: #6b7280;
}

.priority {
  font-weight: 500;
}

.empty-recent {
  text-align: center;
  padding: 3rem;
  color: #9ca3af;
}

@media (max-width: 768px) {
  .stats-grid {
    grid-template-columns: repeat(2, 1fr);
    gap: 1rem;
  }

  .stat-card {
    padding: 1.5rem;
  }

  .stats-charts {
    grid-template-columns: 1fr;
  }

  .completion-chart {
    flex-direction: column;
    align-items: center;
    text-align: center;
  }
}

@media (max-width: 480px) {
  .stats-grid {
    grid-template-columns: 1fr;
  }

  .task-meta {
    flex-direction: column;
    gap: 0.25rem;
  }
}
</style>
