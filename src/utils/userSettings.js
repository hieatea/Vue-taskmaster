const USER_SETTINGS_KEY = "vue-taskmaster-user-settings";

// 默认设置
const defaultSettings = {
  profile: {
    name: "用户",
    email: "user@example.com",
    bio: "",
  },
  tasks: {
    defaultPriority: "medium",
    defaultReminder: "1d",
    autoArchive: true,
    showAnimations: true,
    dailyGoal: 5,
  },
  appearance: {
    theme: "light",
    colorScheme: "blue",
    layout: "comfortable",
    fontSize: 14,
  },
  notifications: {
    deadlineReminders: true,
    dailyDigest: true,
    achievements: true,
    browserNotifications: true,
    sound: false,
    vibration: false,
    dndStart: "22:00",
    dndEnd: "08:00",
  },
  data: {
    autoBackup: true,
    backupFrequency: "weekly",
  },
};

// 保存设置
export const saveSettings = (settings) => {
  try {
    localStorage.setItem(USER_SETTINGS_KEY, JSON.stringify(settings));
    return true;
  } catch (error) {
    console.error("保存设置失败:", error);
    return false;
  }
};

// 加载设置
export const loadSettings = () => {
  try {
    const settingsJson = localStorage.getItem(USER_SETTINGS_KEY);
    if (settingsJson) {
      return JSON.parse(settingsJson);
    }
    return defaultSettings;
  } catch (error) {
    console.error("加载设置失败:", error);
    return defaultSettings;
  }
};

// 重置为默认设置
export const resetSettings = () => {
  try {
    localStorage.setItem(USER_SETTINGS_KEY, JSON.stringify(defaultSettings));
    return true;
  } catch (error) {
    console.error("重置设置失败:", error);
    return false;
  }
};

// 获取特定设置
export const getSetting = (section, key) => {
  const settings = loadSettings();
  return settings[section]?.[key] ?? defaultSettings[section][key];
};

// 更新特定设置
export const updateSetting = (section, key, value) => {
  const settings = loadSettings();
  if (!settings[section]) {
    settings[section] = {};
  }
  settings[section][key] = value;
  return saveSettings(settings);
};

// 导出所有设置
export const exportSettings = () => {
  const settings = loadSettings();
  const tasks = localStorage.getItem("vue-taskmaster-tasks");

  return {
    version: "1.0.0",
    exportDate: new Date().toISOString(),
    tasks: tasks ? JSON.parse(tasks) : [],
    settings: settings,
  };
};

// 导入设置
export const importSettings = (data) => {
  try {
    if (!data.settings || !data.tasks) {
      throw new Error("无效的导入数据格式");
    }

    // 保存设置
    saveSettings(data.settings);

    // 保存任务
    localStorage.setItem("vue-taskmaster-tasks", JSON.stringify(data.tasks));

    return true;
  } catch (error) {
    console.error("导入设置失败:", error);
    return false;
  }
};

// 清除所有数据
export const clearAllData = () => {
  try {
    localStorage.removeItem("vue-taskmaster-tasks");
    localStorage.removeItem("vue-taskmaster-user-settings");
    localStorage.removeItem("vue-taskmaster-user-profile");
    return true;
  } catch (error) {
    console.error("清除数据失败:", error);
    return false;
  }
};

// 应用主题设置
export const applyTheme = (appearanceSettings) => {
  const root = document.documentElement;

  // 设置主题
  if (appearanceSettings.theme === "dark") {
    root.setAttribute("data-theme", "dark");
  } else if (appearanceSettings.theme === "auto") {
    const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    root.setAttribute("data-theme", prefersDark ? "dark" : "light");
  } else {
    root.setAttribute("data-theme", "light");
  }

  // 设置字体大小
  root.style.fontSize = `${appearanceSettings.fontSize}px`;

  // 设置颜色方案
  const colorSchemes = {
    blue: { primary: "#4f46e5", secondary: "#818cf8" },
    purple: { primary: "#7c3aed", secondary: "#a78bfa" },
    green: { primary: "#10b981", secondary: "#34d399" },
    red: { primary: "#ef4444", secondary: "#f87171" },
    orange: { primary: "#f59e0b", secondary: "#fbbf24" },
  };

  const scheme = colorSchemes[appearanceSettings.colorScheme] || colorSchemes.blue;
  root.style.setProperty("--primary-color", scheme.primary);
  root.style.setProperty("--secondary-color", scheme.secondary);
};

// 初始化主题
export const initTheme = () => {
  const settings = loadSettings();
  applyTheme(settings.appearance);
};

// 获取用户统计信息
export const getUserStats = () => {
  const tasks = JSON.parse(localStorage.getItem("vue-taskmaster-tasks") || "[]");
  const total = tasks.length;
  const completed = tasks.filter((task) => task.status === "done").length;

  return {
    total,
    completed,
    completionRate: total > 0 ? Math.round((completed / total) * 100) : 0,
  };
};
