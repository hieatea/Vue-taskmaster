<template>
  <div class="home-view">
    <section class="hero">
      <h2>欢迎使用 Vue任务大师</h2>
      <p>高效管理你的日常任务，提升工作效率</p>
      <router-link to="/tasks" class="cta-button"> 开始管理任务 → </router-link>
    </section>

    <div class="features">
      <div class="feature-card">
        <div class="feature-icon">📝</div>
        <h3>任务管理</h3>
        <p>添加、编辑、删除任务，轻松管理待办事项</p>
      </div>
      <div class="feature-card">
        <div class="feature-icon">✅</div>
        <h3>状态跟踪</h3>
        <p>实时更新任务状态，随时掌握进度</p>
      </div>
      <div class="feature-card">
        <div class="feature-icon">📊</div>
        <h3>数据统计</h3>
        <p>可视化数据展示，了解工作完成情况</p>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: "HomeView",
};
</script>

<style scoped>
.home-view {
  text-align: center;
}

.hero {
  padding: 4rem 2rem;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border-radius: 10px;
  margin-bottom: 3rem;
}

.hero h2 {
  font-size: 2.5rem;
  margin-bottom: 1rem;
}

.hero p {
  font-size: 1.2rem;
  margin-bottom: 2rem;
  opacity: 0.9;
}

.cta-button {
  display: inline-block;
  background: white;
  color: #667eea;
  padding: 0.8rem 2rem;
  border-radius: 30px;
  text-decoration: none;
  font-weight: bold;
  transition: transform 0.3s, box-shadow 0.3s;
}

.cta-button:hover {
  transform: translateY(-2px);
  box-shadow: 0 5px 15px rgba(0, 0, 0, 0.2);
}

.features {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 2rem;
  margin-top: 3rem;
}

.feature-card {
  background: white;
  padding: 2rem;
  border-radius: 10px;
  box-shadow: 0 5px 15px rgba(0, 0, 0, 0.1);
  transition: transform 0.3s;
}

.feature-card:hover {
  transform: translateY(-5px);
}

.feature-icon {
  font-size: 3rem;
  margin-bottom: 1rem;
}

.feature-card h3 {
  margin-bottom: 1rem;
  color: #333;
}

.feature-card p {
  color: #666;
  line-height: 1.6;
}
</style>
