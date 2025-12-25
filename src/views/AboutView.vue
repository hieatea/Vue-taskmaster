<template>
  <div class="about-view">
    <div class="about-card">
      <h2>关于 Vue任务大师</h2>

      <section class="about-section">
        <h3>项目简介</h3>
        <p>
          Vue任务大师是一个基于Vue 3框架开发的任务管理系统，旨在帮助用户高效管理日常任务，
          提升工作效率。本项目综合运用了现代前端开发的核心技术，包括Vue 3、Vue Router、
          响应式设计等。
        </p>
      </section>

      <section class="about-section">
        <h3>主要功能</h3>
        <ul class="features-list">
          <li>✅ 任务添加、编辑、删除</li>
          <li>✅ 任务状态切换（待办、进行中、已完成）</li>
          <li>✅ 任务筛选和搜索</li>
          <li>✅ 数据统计和可视化</li>
          <li>✅ 响应式设计，适配多端</li>
          <li>✅ 数据本地持久化存储</li>
        </ul>
      </section>

      <section class="about-section">
        <h3>技术栈</h3>
        <div class="tech-stack">
          <span class="tech-badge">Vue 3</span>
          <span class="tech-badge">Vue Router</span>
          <span class="tech-badge">JavaScript ES6+</span>
          <span class="tech-badge">CSS3</span>
          <span class="tech-badge">HTML5</span>
          <span class="tech-badge">LocalStorage</span>
          <span class="tech-badge">Flex/Grid布局</span>
        </div>
      </section>

      <section class="about-section">
        <h3>项目目标</h3>
        <p>
          本项目旨在通过实际开发，掌握Vue框架的核心用法，提升前端项目开发能力，
          培养工程化思维和问题解决能力。
        </p>
      </section>
    </div>
  </div>
</template>

<script>
export default {
  name: "AboutView",
};
</script>

<style scoped>
.about-view {
  max-width: 800px;
  margin: 0 auto;
  padding: 1rem;
}

.about-card {
  background: white;
  padding: 2.5rem;
  border-radius: 12px;
  box-shadow: 0 5px 20px rgba(0, 0, 0, 0.1);
}

.about-section {
  margin-bottom: 2.5rem;
}

.about-section h3 {
  color: #333;
  margin-bottom: 1rem;
  font-size: 1.3rem;
  border-left: 4px solid #667eea;
  padding-left: 0.8rem;
}

.about-section p {
  color: #555;
  line-height: 1.8;
  margin-bottom: 1rem;
}

.features-list {
  list-style: none;
  padding-left: 1rem;
}

.features-list li {
  padding: 0.5rem 0;
  color: #555;
}

.tech-stack {
  display: flex;
  flex-wrap: wrap;
  gap: 0.8rem;
}

.tech-badge {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  padding: 0.5rem 1rem;
  border-radius: 20px;
  font-size: 0.9rem;
}
</style>
