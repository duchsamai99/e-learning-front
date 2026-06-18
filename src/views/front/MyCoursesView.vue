<template>
  <main class="account-page">
    <v-container class="page-container">
      <header class="page-header">
        <div>
          <span class="eyebrow">My learning</span>
          <h1>My Online Classes</h1>
          <p>Track your progress and jump back into your lessons.</p>
        </div>
        <v-btn color="primary" to="/courses" prepend-icon="mdi-compass-outline" rounded="lg">Explore classes</v-btn>
      </header>

      <div v-if="loading" class="course-grid">
        <v-skeleton-loader v-for="i in 6" :key="i" type="image, article, actions" class="rounded-xl" />
      </div>

      <section v-else-if="!enrollments.length" class="empty-state">
        <v-icon icon="mdi-laptop-off" size="56" />
        <h2>No online classes yet</h2>
        <p>Choose a class that matches your goals and start learning at your pace.</p>
        <v-btn to="/courses" color="primary" rounded="lg">Browse online classes</v-btn>
      </section>

      <section v-else class="course-grid">
        <article v-for="e in enrollments" :key="e.id" class="course-card">
          <div class="course-cover" :style="{ backgroundImage: `url(${cover(e)})` }">
            <span class="level-chip">{{ e.level }}</span>
            <span v-if="pct(e) === 100" class="complete-chip"><v-icon icon="mdi-check" size="13" /> Complete</span>
          </div>
          <div class="course-content">
            <div class="course-meta"><v-icon icon="mdi-account-circle-outline" size="15" /> {{ e.instructor_name }}</div>
            <h2>{{ e.title }}</h2>
            <div class="progress-head">
              <span>{{ e.completed_lessons }}/{{ e.total_lessons }} lessons</span>
              <strong>{{ pct(e) }}%</strong>
            </div>
            <v-progress-linear :model-value="pct(e)" :color="pct(e) === 100 ? 'success' : 'primary'" bg-color="blue-lighten-4" rounded height="8" />
            <v-btn :color="pct(e) === 100 ? 'success' : 'primary'" variant="tonal" :to="`/courses/${e.course_id}/learn`" block rounded="lg" class="mt-5">
              {{ pct(e) > 0 ? 'Continue Learning' : 'Start Learning' }}
              <v-icon icon="mdi-arrow-right" end />
            </v-btn>
          </div>
        </article>
      </section>
    </v-container>
  </main>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { usersApi } from '@/api';
const enrollments = ref([]);
const loading = ref(true);
function pct(e) { return e.total_lessons > 0 ? Math.round((e.completed_lessons / e.total_lessons) * 100) : 0; }
function cover(e) { return e.thumbnail || `https://picsum.photos/seed/course-${e.course_id}/640/360`; }
onMounted(async () => {
  try { const { data } = await usersApi.enrollments(); enrollments.value = data; }
  finally { loading.value = false; }
});
</script>

<style scoped>
.account-page { background:linear-gradient(180deg,#f1f6ff 0,#f8fafc 280px); min-height:100vh; padding:124px 0 72px; }
.page-container { max-width:1320px; }
.page-header { align-items:end; display:flex; justify-content:space-between; margin-bottom:32px; }
.eyebrow { color:#1976d2; display:block; font-size:.73rem; font-weight:800; letter-spacing:.13em; margin-bottom:8px; text-transform:uppercase; }
.page-header h1 { color:#17233b; font-size:clamp(2rem,4vw,3.1rem); letter-spacing:-.04em; line-height:1.1; margin:0 0 8px; }
.page-header p { color:#7d899b; margin:0; }
.course-grid { display:grid; gap:24px; grid-template-columns:repeat(3,minmax(0,1fr)); }
.course-card { background:#fff; border:1px solid #e3e9f2; border-radius:20px; box-shadow:0 10px 28px rgba(31,54,88,.08); overflow:hidden; transition:.25s ease; }
.course-card:hover { box-shadow:0 18px 40px rgba(31,54,88,.15); transform:translateY(-5px); }
.course-cover { background-position:center; background-size:cover; height:190px; padding:14px; position:relative; }
.course-cover::after { background:linear-gradient(to top,rgba(9,25,55,.35),transparent 70%); content:""; inset:0; position:absolute; }
.level-chip,.complete-chip { align-items:center; backdrop-filter:blur(8px); border-radius:50px; display:inline-flex; font-size:.7rem; font-weight:800; gap:3px; padding:6px 10px; position:relative; text-transform:capitalize; z-index:1; }
.level-chip { background:rgba(255,255,255,.9); color:#1976d2; }
.complete-chip { background:#e9f8ef; color:#16844b; float:right; }
.course-content { padding:20px; }
.course-meta { align-items:center; color:#8994a5; display:flex; font-size:.76rem; gap:5px; margin-bottom:8px; }
.course-content h2 { color:#18253d; font-size:1.08rem; line-height:1.4; margin:0 0 22px; min-height:48px; }
.progress-head { color:#7b8798; display:flex; font-size:.75rem; justify-content:space-between; margin-bottom:7px; }
.progress-head strong { color:#1976d2; }
.empty-state { background:#fff; border:1px dashed #cbd5e1; border-radius:22px; color:#1976d2; padding:70px 24px; text-align:center; }
.empty-state h2 { color:#17233b; margin:16px 0 8px; }
.empty-state p { color:#8792a2; margin:0 auto 22px; max-width:460px; }
@media (max-width:960px) { .course-grid { grid-template-columns:repeat(2,minmax(0,1fr)); } }
@media (max-width:600px) {
  .account-page { padding-top:104px; }
  .page-header { align-items:flex-start; flex-direction:column; gap:18px; }
  .page-header .v-btn { width:100%; }
  .course-grid { grid-template-columns:1fr; }
  .course-cover { height:180px; }
}
</style>
