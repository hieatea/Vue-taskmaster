// 任务状态枚举
export const TaskStatus = {
  TODO: "todo",
  IN_PROGRESS: "in-progress",
  DONE: "done",
};

// 任务优先级枚举
export const TaskPriority = {
  LOW: "low",
  MEDIUM: "medium",
  HIGH: "high",
};

// 任务模型
export class Task {
  constructor(title, description = "", dueDate = "", priority = TaskPriority.MEDIUM) {
    this.id = Date.now().toString() + Math.random().toString(36).substr(2, 9);
    this.title = title;
    this.description = description;
    this.status = TaskStatus.TODO;
    this.priority = priority;
    this.createdAt = new Date().toISOString();
    this.updatedAt = new Date().toISOString();
    this.dueDate = dueDate;
    this.completedAt = null;
  }
}

// 获取任务状态显示文本
export const getStatusText = (status) => {
  const statusMap = {
    [TaskStatus.TODO]: "待办",
    [TaskStatus.IN_PROGRESS]: "进行中",
    [TaskStatus.DONE]: "已完成",
  };
  return statusMap[status] || status;
};

// 获取优先级显示文本
export const getPriorityText = (priority) => {
  const priorityMap = {
    [TaskPriority.LOW]: "低",
    [TaskPriority.MEDIUM]: "中",
    [TaskPriority.HIGH]: "高",
  };
  return priorityMap[priority] || priority;
};

// 获取优先级颜色
export const getPriorityColor = (priority) => {
  const colorMap = {
    [TaskPriority.LOW]: "#10b981", // 绿色
    [TaskPriority.MEDIUM]: "#f59e0b", // 黄色
    [TaskPriority.HIGH]: "#ef4444", // 红色
  };
  return colorMap[priority] || "#6b7280";
};

// 获取状态颜色
export const getStatusColor = (status) => {
  const colorMap = {
    [TaskStatus.TODO]: "#6b7280", // 灰色
    [TaskStatus.IN_PROGRESS]: "#3b82f6", // 蓝色
    [TaskStatus.DONE]: "#10b981", // 绿色
  };
  return colorMap[status] || "#6b7280";
};
