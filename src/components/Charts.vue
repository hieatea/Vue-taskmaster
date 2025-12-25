<template>
  <div class="charts-container">
    <!-- 完成率环形图 -->
    <div class="chart-card">
      <div class="chart-header">
        <h3>任务完成率</h3>
        <div class="chart-value">{{ completionRate }}%</div>
      </div>
      <div class="chart-body">
        <div class="donut-chart">
          <svg width="200" height="200" viewBox="0 0 200 200">
            <!-- 背景圆 -->
            <circle cx="100" cy="100" r="80" fill="none" stroke="#e5e7eb" stroke-width="16" />
            <!-- 进度圆 -->
            <circle
              cx="100"
              cy="100"
              r="80"
              fill="none"
              stroke="#10b981"
              stroke-width="16"
              :stroke-dasharray="`${completionRate * 5.0265} 502.65`"
              stroke-dashoffset="125.66"
              stroke-linecap="round"
              transform="rotate(-90 100 100)"
            />
          </svg>
          <div class="chart-center">
            <div class="center-value">{{ completionRate }}%</div>
            <div class="center-label">完成率</div>
          </div>
        </div>
        <div class="chart-legend">
          <div class="legend-item">
            <span class="legend-color" style="background-color: #10b981"></span>
            <span>已完成 {{ completed }}</span>
          </div>
          <div class="legend-item">
            <span class="legend-color" style="background-color: #e5e7eb"></span>
            <span>未完成 {{ total - completed }}</span>
          </div>
        </div>
      </div>
    </div>

    <!-- 优先级分布条形图 -->
    <div class="chart-card">
      <div class="chart-header">
        <h3>优先级分布</h3>
      </div>
      <div class="chart-body">
        <div class="bar-chart">
          <div class="bar-item">
            <div class="bar-label">高</div>
            <div class="bar-container">
              <div
                class="bar-fill high"
                :style="{ width: getPriorityPercentage('high') + '%' }"
              ></div>
              <div class="bar-value">{{ priorityStats.high }}</div>
            </div>
            <div class="bar-percentage">{{ getPriorityPercentage("high") }}%</div>
          </div>
          <div class="bar-item">
            <div class="bar-label">中</div>
            <div class="bar-container">
              <div
                class="bar-fill medium"
                :style="{ width: getPriorityPercentage('medium') + '%' }"
              ></div>
              <div class="bar-value">{{ priorityStats.medium }}</div>
            </div>
            <div class="bar-percentage">{{ getPriorityPercentage("medium") }}%</div>
          </div>
          <div class="bar-item">
            <div class="bar-label">低</div>
            <div class="bar-container">
              <div
                class="bar-fill low"
                :style="{ width: getPriorityPercentage('low') + '%' }"
              ></div>
              <div class="bar-value">{{ priorityStats.low }}</div>
            </div>
            <div class="bar-percentage">{{ getPriorityPercentage("low") }}%</div>
          </div>
        </div>
      </div>
    </div>

    <!-- 状态分布饼图 -->
    <div class="chart-card">
      <div class="chart-header">
        <h3>状态分布</h3>
      </div>
      <div class="chart-body">
        <div class="pie-chart-container">
          <div class="pie-chart">
            <svg width="180" height="180" viewBox="0 0 180 180">
              <!-- 待办 -->
              <circle
                cx="90"
                cy="90"
                r="70"
                fill="none"
                stroke="#6b7280"
                stroke-width="40"
                :stroke-dasharray="`${statusPercentages.todo * 4.398} 439.8`"
                stroke-dashoffset="0"
              />
              <!-- 进行中 -->
              <circle
                cx="90"
                cy="90"
                r="70"
                fill="none"
                stroke="#3b82f6"
                stroke-width="40"
                :stroke-dasharray="`${statusPercentages.inProgress * 4.398} 439.8`"
                :stroke-dashoffset="`${-statusPercentages.todo * 4.398}`"
              />
              <!-- 已完成 -->
              <circle
                cx="90"
                cy="90"
                r="70"
                fill="none"
                stroke="#10b981"
                stroke-width="40"
                :stroke-dasharray="`${statusPercentages.done * 4.398} 439.8`"
                :stroke-dashoffset="`${
                  -(statusPercentages.todo + statusPercentages.inProgress) * 4.398
                }`"
              />
            </svg>
          </div>
          <div class="pie-legend">
            <div class="legend-item">
              <span class="legend-color" style="background-color: #6b7280"></span>
              <span>待办 {{ statusStats.todo }}</span>
            </div>
            <div class="legend-item">
              <span class="legend-color" style="background-color: #3b82f6"></span>
              <span>进行中 {{ statusStats.inProgress }}</span>
            </div>
            <div class="legend-item">
              <span class="legend-color" style="background-color: #10b981"></span>
              <span>已完成 {{ statusStats.done }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 趋势折线图 -->
    <div class="chart-card wide">
      <div class="chart-header">
        <h3>任务完成趋势</h3>
        <div class="time-range">
          <select v-model="trendRange" class="range-select">
            <option value="7">最近7天</option>
            <option value="30">最近30天</option>
            <option value="90">最近90天</option>
          </select>
        </div>
      </div>
      <div class="chart-body">
        <div class="line-chart">
          <div class="chart-grid">
            <div class="grid-line" v-for="i in 5" :key="i"></div>
          </div>
          <div class="data-points">
            <div
              v-for="(point, index) in trendData"
              :key="index"
              class="data-point"
              :style="{
                left: `${(index / (trendData.length - 1)) * 100}%`,
                bottom: `${(point.value / maxTrendValue) * 100}%`,
              }"
              :title="`${point.date}: ${point.value}个任务`"
            >
              <div class="point-tooltip">
                {{ point.date }}<br />
                完成: {{ point.value }}个
              </div>
            </div>
          </div>
          <div class="line-path"></div>
          <div class="x-axis">
            <div
              v-for="(point, index) in trendData"
              :key="index"
              class="x-label"
              :style="{ left: `${(index / (trendData.length - 1)) * 100}%` }"
            >
              {{ point.label }}
            </div>
          </div>
          <div class="y-axis">
            <div
              v-for="(value, index) in yAxisValues"
              :key="index"
              class="y-label"
              :style="{ bottom: `${(value / maxTrendValue) * 100}%` }"
            >
              {{ value }}
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: "Charts",
  props: {
    tasks: {
      type: Array,
      required: true,
      default: () => [],
    },
  },
  data() {
    return {
      trendRange: "7",
    };
  },
  computed: {
    // 完成率相关
    total() {
      return this.tasks.length;
    },
    completed() {
      return this.tasks.filter((task) => task.status === "done").length;
    },
    completionRate() {
      return this.total > 0 ? Math.round((this.completed / this.total) * 100) : 0;
    },

    // 优先级统计
    priorityStats() {
      return {
        high: this.tasks.filter((task) => task.priority === "high").length,
        medium: this.tasks.filter((task) => task.priority === "medium").length,
        low: this.tasks.filter((task) => task.priority === "low").length,
      };
    },

    // 状态统计
    statusStats() {
      return {
        todo: this.tasks.filter((task) => task.status === "todo").length,
        inProgress: this.tasks.filter((task) => task.status === "in-progress").length,
        done: this.tasks.filter((task) => task.status === "done").length,
      };
    },

    statusPercentages() {
      const total = this.total || 1;
      return {
        todo: (this.statusStats.todo / total) * 100,
        inProgress: (this.statusStats.inProgress / total) * 100,
        done: (this.statusStats.done / total) * 100,
      };
    },

    // 趋势数据
    trendData() {
      const days = parseInt(this.trendRange);
      const data = [];
      const today = new Date();

      // 生成过去几天的数据
      for (let i = days - 1; i >= 0; i--) {
        const date = new Date(today);
        date.setDate(date.getDate() - i);

        const dateStr = date.toISOString().split("T")[0];
        const dayStr = date.getDate().toString();

        // 统计当天完成的任务数
        const completedToday = this.tasks.filter((task) => {
          if (!task.completedAt) return false;
          const completedDate = task.completedAt.split("T")[0];
          return completedDate === dateStr;
        }).length;

        data.push({
          date: dateStr,
          label: dayStr,
          value: completedToday,
        });
      }

      return data;
    },

    maxTrendValue() {
      const values = this.trendData.map((point) => point.value);
      return Math.max(...values, 1); // 至少为1，避免除以0
    },

    yAxisValues() {
      const max = this.maxTrendValue;
      const step = Math.ceil(max / 4);
      const values = [];

      for (let i = 0; i <= 4; i++) {
        values.push(i * step);
      }

      return values;
    },
  },
  methods: {
    getPriorityPercentage(priority) {
      const total = this.total || 1;
      const count = this.priorityStats[priority] || 0;
      return Math.round((count / total) * 100);
    },
  },
};
</script>

<style scoped>
.charts-container {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(350px, 1fr));
  gap: 1.5rem;
  margin-bottom: 2rem;
}

.chart-card {
  background: white;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  padding: 1.5rem;
}

.chart-card.wide {
  grid-column: 1 / -1;
}

.chart-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.5rem;
}

.chart-header h3 {
  margin: 0;
  font-size: 1.125rem;
  color: #1f2937;
}

.chart-value {
  font-size: 1.5rem;
  font-weight: 700;
  color: #10b981;
}

.range-select {
  padding: 0.5rem;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  font-size: 0.875rem;
  background-color: white;
  cursor: pointer;
}

/* 环形图 */
.donut-chart {
  position: relative;
  width: 200px;
  height: 200px;
  margin: 0 auto 1.5rem;
}

.chart-center {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  text-align: center;
}

.center-value {
  font-size: 1.75rem;
  font-weight: 700;
  color: #1f2937;
}

.center-label {
  font-size: 0.875rem;
  color: #6b7280;
}

/* 条形图 */
.bar-chart {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.bar-item {
  display: grid;
  grid-template-columns: 40px 1fr 40px;
  align-items: center;
  gap: 1rem;
}

.bar-label {
  font-weight: 500;
  color: #374151;
  text-align: right;
}

.bar-container {
  position: relative;
  height: 24px;
  background: #f3f4f6;
  border-radius: 12px;
  overflow: hidden;
}

.bar-fill {
  height: 100%;
  border-radius: 12px;
  transition: width 1s ease;
}

.bar-fill.high {
  background: linear-gradient(90deg, #fee2e2, #ef4444);
}

.bar-fill.medium {
  background: linear-gradient(90deg, #fef3c7, #f59e0b);
}

.bar-fill.low {
  background: linear-gradient(90deg, #d1fae5, #10b981);
}

.bar-value {
  position: absolute;
  left: 0.75rem;
  top: 50%;
  transform: translateY(-50%);
  font-size: 0.875rem;
  font-weight: 600;
  color: #1f2937;
}

.bar-percentage {
  font-weight: 600;
  color: #4b5563;
  text-align: center;
  min-width: 40px;
}

/* 饼图 */
.pie-chart-container {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 2rem;
}

.pie-chart {
  width: 180px;
  height: 180px;
}

.pie-legend {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.legend-item {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  font-size: 0.875rem;
  color: #4b5563;
}

.legend-color {
  width: 12px;
  height: 12px;
  border-radius: 50%;
  flex-shrink: 0;
}

/* 折线图 */
.line-chart {
  position: relative;
  height: 300px;
  background: #f8fafc;
  border-radius: 8px;
  padding: 1rem;
}

.chart-grid {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}

.grid-line {
  height: 1px;
  background: linear-gradient(
    90deg,
    transparent,
    #e5e7eb 20px,
    #e5e7eb calc(100% - 20px),
    transparent
  );
}

.data-points {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
}

.data-point {
  position: absolute;
  width: 12px;
  height: 12px;
  background: #4f46e5;
  border: 2px solid white;
  border-radius: 50%;
  transform: translate(-50%, 50%);
  cursor: pointer;
  transition: all 0.2s;
}

.data-point:hover {
  transform: translate(-50%, 50%) scale(1.5);
  z-index: 10;
}

.data-point:hover .point-tooltip {
  opacity: 1;
  transform: translate(-50%, 0);
}

.point-tooltip {
  position: absolute;
  bottom: 20px;
  left: 50%;
  transform: translate(-50%, 10px);
  background: rgba(0, 0, 0, 0.8);
  color: white;
  padding: 0.5rem;
  border-radius: 6px;
  font-size: 0.75rem;
  white-space: nowrap;
  opacity: 0;
  transition: all 0.2s;
  pointer-events: none;
}

.point-tooltip::after {
  content: "";
  position: absolute;
  top: 100%;
  left: 50%;
  transform: translateX(-50%);
  border: 4px solid transparent;
  border-top-color: rgba(0, 0, 0, 0.8);
}

.line-path {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: linear-gradient(
    to bottom,
    transparent,
    rgba(79, 70, 229, 0.1) 30%,
    rgba(79, 70, 229, 0.2) 100%
  );
  clip-path: polygon(0% 100%, var(--line-path) 100%, 100% 100%);
}

.x-axis {
  position: absolute;
  bottom: -2rem;
  left: 0;
  right: 0;
  display: flex;
  justify-content: space-between;
}

.x-label {
  font-size: 0.75rem;
  color: #6b7280;
  transform: translateX(-50%);
}

.y-axis {
  position: absolute;
  top: 0;
  left: -3rem;
  bottom: 0;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}

.y-label {
  font-size: 0.75rem;
  color: #6b7280;
  transform: translateY(50%);
}

@media (max-width: 768px) {
  .charts-container {
    grid-template-columns: 1fr;
  }

  .pie-chart-container {
    flex-direction: column;
    gap: 1rem;
  }

  .line-chart {
    height: 250px;
  }

  .x-axis {
    bottom: -1.5rem;
  }
}
</style>
