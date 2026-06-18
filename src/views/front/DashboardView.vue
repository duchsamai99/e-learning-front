<template>
  <main class="learner-page">
    <section class="welcome-hero">
      <v-container class="page-container">
        <div class="welcome-content">
          <div>
            <span class="eyebrow">Learning dashboard</span>
            <h1>Welcome back, {{ firstName }}</h1>
            <p>Keep your momentum going. Your next lesson is ready when you are.</p>
          </div>
          <div class="hero-actions">
            <v-btn color="white" variant="flat" to="/my-courses" prepend-icon="mdi-play-circle" rounded="lg">
              Continue learning
            </v-btn>
            <v-btn color="white" variant="outlined" to="/courses" prepend-icon="mdi-compass-outline" rounded="lg">
              Explore classes
            </v-btn>
          </div>
        </div>
      </v-container>
    </section>

    <v-container class="page-container dashboard-content">
      <div class="stats-grid">
        <article v-for="stat in userStats" :key="stat.label" class="stat-card" :class="stat.tone">
          <div class="stat-icon"><v-icon :icon="stat.icon" size="26" /></div>
          <div>
            <strong>{{ stat.value }}</strong>
            <span>{{ stat.label }}</span>
          </div>
        </article>
      </div>

      <section class="content-section">
        <div class="section-heading">
          <div>
            <span class="eyebrow dark">Your learning</span>
            <h2>Continue where you left off</h2>
          </div>
          <v-btn to="/my-courses" variant="text" color="primary" append-icon="mdi-arrow-right">View all</v-btn>
        </div>

        <div v-if="loading" class="course-grid">
          <v-skeleton-loader v-for="i in 3" :key="i" type="image, article, actions" class="rounded-xl" />
        </div>

        <div v-else-if="!enrollments.length" class="empty-state">
          <div class="empty-icon"><v-icon icon="mdi-bookshelf" size="48" /></div>
          <h3>Start your first online class</h3>
          <p>Browse practical classes and begin building a new skill today.</p>
          <v-btn color="primary" to="/courses" rounded="lg" prepend-icon="mdi-compass-outline">Browse online classes</v-btn>
        </div>

        <div v-else class="course-grid">
          <router-link
            v-for="e in enrollments.slice(0, 3)"
            :key="e.id"
            :to="`/courses/${e.course_id}/learn`"
            class="learning-card"
          >
            <div class="course-cover" :style="{ backgroundImage: `url(${cover(e)})` }">
              <span class="level-chip">{{ e.level }}</span>
              <span class="progress-badge">{{ progressPct(e) }}%</span>
            </div>
            <div class="course-body">
              <h3>{{ e.title }}</h3>
              <p>By {{ e.instructor_name }}</p>
              <div class="progress-row">
                <span>{{ e.completed_lessons }} of {{ e.total_lessons }} lessons</span>
                <strong>{{ progressPct(e) ? 'Continue' : 'Start' }}</strong>
              </div>
              <v-progress-linear :model-value="progressPct(e)" color="primary" bg-color="blue-lighten-4" rounded height="7" />
            </div>
          </router-link>
        </div>
      </section>
    </v-container>
  </main>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { useAuthStore } from '@/stores/auth';
import { usersApi } from '@/api';

const auth = useAuthStore();
const enrollments = ref([]);
const loading = ref(true);
const firstName = computed(() => auth.user?.name?.split(' ')[0] || 'Learner');

const userStats = computed(() => [
  { label: 'Online classes', value: enrollments.value.length, tone: 'blue', icon: 'mdi-laptop' },
  { label: 'Lessons completed', value: enrollments.value.reduce((s, e) => s + e.completed_lessons, 0), tone: 'green', icon: 'mdi-check-decagram' },
  { label: 'Classes in progress', value: enrollments.value.filter(e => progressPct(e) > 0 && progressPct(e) < 100).length, tone: 'orange', icon: 'mdi-chart-timeline-variant-shimmer' },
]);

function progressPct(e) {
  return e.total_lessons > 0 ? Math.round((e.completed_lessons / e.total_lessons) * 100) : 0;
}
function cover(e) {
  return e.thumbnail || `https://picsum.photos/seed/course-${e.course_id}/640/360`;
}

onMounted(async () => {
  try {
    const { data } = await usersApi.enrollments();
    enrollments.value = data;
  } finally { loading.value = false; }
});
</script>

<style scoped>
.learner-page { background:#f6f8fc; min-height:100vh; padding-bottom:64px; }
.page-container { max-width:1320px; }
.welcome-hero { background:linear-gradient(135deg,#102a56 0%,#1769d2 58%,#16a1a3 100%); color:#fff; padding:126px 0 72px; position:relative; overflow:hidden; }
.welcome-hero::after { background:radial-gradient(circle,rgba(255,255,255,.18),transparent 68%); content:""; height:420px; position:absolute; right:-100px; top:-190px; width:420px; }
.welcome-content { align-items:flex-end; display:flex; gap:32px; justify-content:space-between; position:relative; z-index:1; }
.eyebrow { color:#b9dcff; display:block; font-size:.75rem; font-weight:800; letter-spacing:.13em; margin-bottom:10px; text-transform:uppercase; }
.eyebrow.dark { color:#1976d2; }
.welcome-content h1 { font-size:clamp(2rem,4vw,3.7rem); letter-spacing:-.04em; line-height:1.05; margin:0 0 14px; }
.welcome-content p { color:rgba(255,255,255,.82); font-size:1.05rem; margin:0; }
.hero-actions { display:flex; flex-wrap:wrap; gap:10px; }
.dashboard-content { margin-top:-34px; position:relative; z-index:2; }
.stats-grid { display:grid; gap:18px; grid-template-columns:repeat(3,1fr); }
.stat-card { align-items:center; background:#fff; border:1px solid #e7ebf2; border-radius:18px; box-shadow:0 12px 32px rgba(29,49,82,.08); display:flex; gap:16px; padding:22px; }
.stat-icon { align-items:center; border-radius:14px; display:flex; height:52px; justify-content:center; width:52px; }
.stat-card strong,.stat-card span { display:block; }
.stat-card strong { color:#17233b; font-size:1.8rem; line-height:1; margin-bottom:5px; }
.stat-card span { color:#718096; font-size:.84rem; font-weight:600; }
.stat-card.blue .stat-icon { background:#e8f1ff; color:#1976d2; }
.stat-card.green .stat-icon { background:#e8f7ef; color:#22a060; }
.stat-card.orange .stat-icon { background:#fff3df; color:#ed9b22; }
.content-section { margin-top:50px; }
.section-heading { align-items:end; display:flex; justify-content:space-between; margin-bottom:20px; }
.section-heading h2 { color:#17233b; font-size:1.55rem; letter-spacing:-.02em; margin:0; }
.course-grid { display:grid; gap:20px; grid-template-columns:repeat(3,minmax(0,1fr)); }
.learning-card { background:#fff; border:1px solid #e5eaf2; border-radius:18px; box-shadow:0 8px 25px rgba(29,49,82,.06); color:inherit; overflow:hidden; text-decoration:none; transition:.25s ease; }
.learning-card:hover { box-shadow:0 16px 36px rgba(29,49,82,.14); transform:translateY(-4px); }
.course-cover { background-position:center; background-size:cover; height:160px; padding:14px; position:relative; }
.course-cover::after { background:linear-gradient(to top,rgba(5,18,40,.4),transparent 70%); content:""; inset:0; position:absolute; }
.level-chip,.progress-badge { backdrop-filter:blur(8px); border-radius:50px; font-size:.7rem; font-weight:800; padding:6px 10px; position:relative; text-transform:capitalize; z-index:1; }
.level-chip { background:rgba(255,255,255,.88); color:#1769d2; }
.progress-badge { background:#1769d2; color:#fff; float:right; }
.course-body { padding:18px; }
.course-body h3 { color:#17233b; font-size:1rem; margin:0 0 5px; }
.course-body p { color:#8993a4; font-size:.8rem; margin:0 0 18px; }
.progress-row { color:#7a8597; display:flex; font-size:.73rem; justify-content:space-between; margin-bottom:7px; }
.progress-row strong { color:#1976d2; }
.empty-state { background:#fff; border:1px dashed #cbd5e1; border-radius:20px; padding:54px 24px; text-align:center; }
.empty-icon { align-items:center; background:#eaf2ff; border-radius:50%; color:#1976d2; display:flex; height:90px; justify-content:center; margin:0 auto 18px; width:90px; }
.empty-state h3 { color:#17233b; margin-bottom:7px; }
.empty-state p { color:#8490a2; margin:0 auto 20px; max-width:420px; }
@media (max-width:960px) { .stats-grid,.course-grid { grid-template-columns:repeat(2,minmax(0,1fr)); } .welcome-content { align-items:flex-start; flex-direction:column; } }
@media (max-width:600px) {
  .welcome-hero { padding:104px 0 62px; }
  .dashboard-content { margin-top:-24px; }
  .stats-grid,.course-grid { grid-template-columns:1fr; }
  .section-heading { align-items:flex-start; gap:8px; }
  .section-heading .v-btn { display:none; }
  .hero-actions,.hero-actions .v-btn { width:100%; }
}
</style>
