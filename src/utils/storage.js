const STORAGE_KEY = "vue-taskmaster-tasks";

// 保存任务到LocalStorage
export const saveTasksToStorage = (tasks) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    return true;
  } catch (error) {
    console.error("保存任务失败:", error);
    return false;
  }
};

// 从LocalStorage加载任务
export const loadTasksFromStorage = () => {
  try {
    const tasksJson = localStorage.getItem(STORAGE_KEY);
    if (tasksJson) {
      return JSON.parse(tasksJson);
    }
    return [];
  } catch (error) {
    console.error("加载任务失败:", error);
    return [];
  }
};

// 清除所有任务
export const clearTasksStorage = () => {
  try {
    localStorage.removeItem(STORAGE_KEY);
    return true;
  } catch (error) {
    console.error("清除任务失败:", error);
    return false;
  }
};

// 获取任务统计
export const getTasksStats = (tasks) => {
  const total = tasks.length;
  const todo = tasks.filter((task) => task.status === "todo").length;
  const inProgress = tasks.filter((task) => task.status === "in-progress").length;
  const done = tasks.filter((task) => task.status === "done").length;
  const today = new Date().toISOString().split("T")[0];
  const dueToday = tasks.filter((task) => task.dueDate === today && task.status !== "done").length;

  return {
    total,
    todo,
    inProgress,
    done,
    dueToday,
    completionRate: total > 0 ? Math.round((done / total) * 100) : 0,
  };
};
