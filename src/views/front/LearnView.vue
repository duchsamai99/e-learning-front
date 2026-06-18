<template>
  <div class="learn-page">

    <!-- ── Top Bar ── -->
    <div class="learn-topbar">
      <v-btn :to="`/courses/${route.params.id}`" variant="text" color="white" size="small" class="mr-3" prepend-icon="mdi-arrow-left">
        Back to Course
      </v-btn>
      <div class="topbar-divider" />
      <div class="topbar-progress">
        <span class="progress-label">{{ completedIds.size }}/{{ lessons.length }} completed</span>
        <div class="progress-bar-wrap">
          <div class="progress-bar-fill" :style="`width:${progressPct}%`" />
        </div>
        <span class="progress-pct">{{ progressPct }}%</span>
      </div>
    </div>

    <!-- ── Body ── -->
    <div class="learn-body">

      <!-- ── Sidebar ── -->
      <aside class="learn-sidebar">
        <div class="sidebar-head">
          <v-icon icon="mdi-book-open-variant" size="18" color="primary" class="mr-2" />
          Course Lessons
        </div>

        <div class="sidebar-empty" v-if="!lessons.length && !loading">
          <v-icon icon="mdi-book-clock-outline" size="40" color="primary" style="opacity:.3" />
          <p>Lessons coming soon</p>
          <span>The instructor is preparing content</span>
        </div>

        <div
          v-for="(lesson, i) in lessons"
          :key="lesson.id"
          class="sidebar-lesson"
          :class="{
            'is-active': currentLesson?.id === lesson.id,
            'is-done': completedIds.has(lesson.id)
          }"
          @click="selectLesson(lesson)"
        >
          <div class="lesson-status">
            <div v-if="completedIds.has(lesson.id)" class="status-done">
              <v-icon icon="mdi-check" size="14" color="white" />
            </div>
            <div v-else-if="currentLesson?.id === lesson.id" class="status-active">
              {{ i + 1 }}
            </div>
            <div v-else class="status-num">{{ i + 1 }}</div>
          </div>
          <div class="lesson-info">
            <div class="lesson-name">{{ lesson.title }}</div>
            <div class="lesson-meta-row">
              <span v-if="lesson.video_url" class="lesson-type-tag video">
                <v-icon icon="mdi-play-circle" size="11" /> Video
              </span>
              <span v-if="lesson.content" class="lesson-type-tag text">
                <v-icon icon="mdi-text" size="11" /> Text
              </span>
              <span v-if="lesson.duration" class="lesson-dur">{{ formatDuration(lesson.duration) }}</span>
            </div>
          </div>
        </div>
      </aside>

      <!-- ── Main ── -->
      <main class="learn-main">

        <!-- Loading -->
        <div v-if="loading" class="learn-center">
          <v-progress-circular indeterminate color="primary" size="52" />
          <p class="mt-4 text-grey">Loading course...</p>
        </div>

        <!-- No lessons at all -->
        <div v-else-if="!lessons.length" class="no-content-state">
          <div class="no-content-inner">
            <div class="no-content-icon">
              <v-icon icon="mdi-book-clock-outline" size="56" color="primary" />
            </div>
            <h2>Content Coming Soon</h2>
            <p>The instructor is still preparing lessons for this course. Check back soon — great things are on the way!</p>
            <div class="no-content-steps">
              <div class="step-card">
                <v-avatar color="primary" variant="tonal" size="42"><v-icon icon="mdi-bell-outline" size="22" /></v-avatar>
                <div>
                  <strong>Stay Notified</strong>
                  <span>You'll be the first to know when lessons are ready</span>
                </div>
              </div>
              <div class="step-card">
                <v-avatar color="success" variant="tonal" size="42"><v-icon icon="mdi-certificate-outline" size="22" /></v-avatar>
                <div>
                  <strong>Certificate Ready</strong>
                  <span>Complete all lessons to earn your certificate</span>
                </div>
              </div>
              <div class="step-card">
                <v-avatar color="warning" variant="tonal" size="42"><v-icon icon="mdi-headphones" size="22" /></v-avatar>
                <div>
                  <strong>Expert Instructor</strong>
                  <span>Learn from hands-on real-world experience</span>
                </div>
              </div>
            </div>
            <v-btn :to="`/courses/${route.params.id}`" color="primary" variant="outlined" rounded="lg" prepend-icon="mdi-arrow-left">
              Back to Course
            </v-btn>
          </div>
        </div>

        <!-- No lesson selected yet -->
        <div v-else-if="!currentLesson" class="welcome-state">
          <div class="welcome-inner">
            <div class="welcome-hero">
              <div class="welcome-play-ring">
                <div class="welcome-play-btn" @click="selectLesson(lessons[0])">
                  <v-icon icon="mdi-play" size="36" color="white" />
                </div>
              </div>
            </div>
            <h2>Welcome to the Course!</h2>
            <p>You're enrolled and ready to start. Click the button below or select any lesson from the sidebar to begin your learning journey.</p>
            <div class="welcome-stats">
              <div class="wstat">
                <v-icon icon="mdi-book-open-variant" color="primary" size="20" />
                <strong>{{ lessons.length }}</strong>
                <span>Lessons</span>
              </div>
              <div class="wstat-divider" />
              <div class="wstat">
                <v-icon icon="mdi-clock-outline" color="warning" size="20" />
                <strong>{{ totalDurationStr }}</strong>
                <span>Total</span>
              </div>
              <div class="wstat-divider" />
              <div class="wstat">
                <v-icon icon="mdi-certificate-outline" color="success" size="20" />
                <strong>1</strong>
                <span>Certificate</span>
              </div>
            </div>
            <v-btn color="primary" size="large" rounded="lg" prepend-icon="mdi-play-circle" @click="selectLesson(lessons[0])">
              Start First Lesson
            </v-btn>
          </div>
        </div>

        <!-- Lesson content -->
        <div v-else class="lesson-area">

          <!-- Lesson header -->
          <div class="lesson-header">
            <div class="lesson-breadcrumb">
              <span>Lesson {{ currentIndex + 1 }} of {{ lessons.length }}</span>
              <span v-if="completedIds.has(currentLesson.id)" class="done-badge">
                <v-icon icon="mdi-check-circle" size="14" /> Completed
              </span>
            </div>
            <h1 class="lesson-title">{{ currentLesson.title }}</h1>
            <div class="lesson-meta">
              <span v-if="currentLesson.duration"><v-icon size="14" icon="mdi-clock-outline" /> {{ formatDuration(currentLesson.duration) }}</span>
              <span v-if="currentLesson.video_url"><v-icon size="14" icon="mdi-video" /> Video lesson</span>
              <span v-if="currentLesson.content"><v-icon size="14" icon="mdi-text-box" /> Reading material</span>
              <span v-if="currentLesson.document_url"><v-icon size="14" icon="mdi-paperclip" /> Attachment</span>
            </div>
          </div>

          <!-- Video -->
          <template v-if="currentLesson.video_url">
            <div class="content-block">
              <div class="content-block-label">
                <v-icon icon="mdi-play-circle" color="primary" size="18" class="mr-1" /> Video Lesson
              </div>
              <div class="video-wrap">
                <video v-if="isLocalVideo(currentLesson.video_url)" :key="currentLesson.id" controls class="video-player" :src="currentLesson.video_url">
                  Your browser does not support video.
                </video>
                <div v-else class="video-iframe-wrap">
                  <iframe :key="currentLesson.id" :src="embedUrl(currentLesson.video_url)" frameborder="0" allowfullscreen allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" class="video-iframe" />
                </div>
              </div>
            </div>
          </template>

          <!-- Text content -->
          <template v-if="currentLesson.content">
            <div class="content-block">
              <div class="content-block-label">
                <v-icon icon="mdi-text-box-outline" color="primary" size="18" class="mr-1" /> Lesson Material
              </div>
              <div class="content-text">
                <div class="lesson-content" v-html="currentLesson.content" />
              </div>
            </div>
          </template>

          <!-- Attachment -->
          <template v-if="currentLesson.document_url">
            <div class="content-block">
              <div class="content-block-label">
                <v-icon icon="mdi-paperclip" color="warning" size="18" class="mr-1" /> Attachment
              </div>
              <div class="attachment-card">
                <v-icon :icon="docIcon(currentLesson.document_url)" size="40" :color="docColor(currentLesson.document_url)" />
                <div class="attachment-info">
                  <div class="attachment-name">{{ docName(currentLesson.document_url) }}</div>
                  <div class="attachment-ext">{{ docExt(currentLesson.document_url) }} file</div>
                </div>
                <v-btn color="primary" variant="tonal" prepend-icon="mdi-download" rounded="lg" :href="currentLesson.document_url" target="_blank" download>
                  Download
                </v-btn>
              </div>
            </div>
          </template>

          <!-- Empty -->
          <div v-if="!currentLesson.video_url && !currentLesson.content && !currentLesson.document_url" class="content-block">
            <v-alert type="info" variant="tonal" rounded="lg">No content has been added to this lesson yet.</v-alert>
          </div>

          <!-- Actions -->
          <div class="lesson-actions">
            <v-btn v-if="prevLesson" variant="outlined" prepend-icon="mdi-arrow-left" rounded="lg" @click="selectLesson(prevLesson)">
              Previous
            </v-btn>
            <div v-else style="flex:1" />

            <div class="action-center">
              <v-btn
                v-if="!completedIds.has(currentLesson.id)"
                color="success" size="large" rounded="lg"
                prepend-icon="mdi-check-circle" :loading="marking"
                @click="markComplete"
              >
                Mark as Complete
              </v-btn>
              <div v-else class="completed-badge">
                <v-icon icon="mdi-check-circle" color="success" size="20" class="mr-1" />
                Lesson Completed
              </div>
            </div>

            <v-btn v-if="nextLesson" color="primary" append-icon="mdi-arrow-right" rounded="lg" @click="selectLesson(nextLesson)">
              Next Lesson
            </v-btn>
            <template v-else>
              <v-btn color="warning" prepend-icon="mdi-trophy" rounded="lg" :to="`/courses/${route.params.id}/quiz`">
                Take Quiz & Certificate
              </v-btn>
            </template>
          </div>

        </div>
      </main>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { lessonsApi, coursesApi, usersApi } from '@/api';
import { useAuthStore } from '@/stores/auth';

const route = useRoute();
const router = useRouter();
const auth = useAuthStore();
const lessons = ref([]);
const currentLesson = ref(null);
const completedIds = ref(new Set());
const marking = ref(false);
const loading = ref(true);
const courseName = ref('');

const currentIndex = computed(() => lessons.value.findIndex(l => l.id === currentLesson.value?.id));
const totalDurationStr = computed(() => {
  const total = lessons.value.reduce((s, l) => s + (l.duration || 0), 0);
  if (!total) return '—';
  return total >= 60 ? `${Math.floor(total / 60)}h ${total % 60}m` : `${total}m`;
});
const prevLesson = computed(() => currentIndex.value > 0 ? lessons.value[currentIndex.value - 1] : null);
const nextLesson = computed(() => currentIndex.value < lessons.value.length - 1 ? lessons.value[currentIndex.value + 1] : null);
const progressPct = computed(() => lessons.value.length ? Math.round((completedIds.value.size / lessons.value.length) * 100) : 0);

function formatDuration(mins) {
  if (!mins) return '';
  return mins >= 60 ? `${Math.floor(mins / 60)}h ${mins % 60}m` : `${mins}m`;
}
function isLocalVideo(url) { return url?.includes('/uploads/videos/'); }
function docName(url) { return url ? decodeURIComponent(url.split('/').pop().replace(/^\d+-\d+-/, '')) : ''; }
function docExt(url) { return url ? url.split('.').pop().toUpperCase() : ''; }
function docIcon(url) {
  const ext = (url || '').split('.').pop().toLowerCase();
  return { pdf:'mdi-file-pdf-box', docx:'mdi-file-word-box', doc:'mdi-file-word-box', xlsx:'mdi-file-excel-box', xls:'mdi-file-excel-box', pptx:'mdi-file-powerpoint-box', ppt:'mdi-file-powerpoint-box', zip:'mdi-folder-zip', rar:'mdi-folder-zip' }[ext] || 'mdi-file';
}
function docColor(url) {
  const ext = (url || '').split('.').pop().toLowerCase();
  return { pdf:'red', docx:'blue', doc:'blue', xlsx:'green', xls:'green', pptx:'orange', ppt:'orange' }[ext] || 'grey';
}
function embedUrl(url) {
  if (!url) return url;
  const yt = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([^&?/]+)/);
  if (yt) return `https://www.youtube.com/embed/${yt[1]}`;
  const vi = url.match(/vimeo\.com\/(\d+)/);
  if (vi) return `https://player.vimeo.com/video/${vi[1]}`;
  return url;
}
function selectLesson(lesson) {
  currentLesson.value = lesson;
  window.scrollTo({ top: 0 });
}
async function markComplete() {
  marking.value = true;
  try {
    await lessonsApi.complete(currentLesson.value.id);
    completedIds.value = new Set([...completedIds.value, currentLesson.value.id]);
    if (nextLesson.value) setTimeout(() => selectLesson(nextLesson.value), 800);
  } finally { marking.value = false; }
}

onMounted(async () => {
  if (!auth.isAuthenticated) { router.push('/login'); return; }
  try {
    const { data: enrollments } = await usersApi.enrollments();
    const isEnrolled = enrollments.some(e => e.course_id === Number(route.params.id));
    if (!isEnrolled) { router.push({ path: `/courses/${route.params.id}`, query: { payment_required: '1' } }); return; }
    const [lessonsRes, courseRes] = await Promise.all([lessonsApi.byCourse(route.params.id), coursesApi.get(route.params.id)]);
    lessons.value = lessonsRes.data;
    courseName.value = courseRes.data.title;
    if (lessonsRes.data.length) currentLesson.value = lessonsRes.data[0];
  } finally { loading.value = false; }
});
</script>

<style scoped>
/* ── Page layout ── */
.learn-page { display: flex; flex-direction: column; height: 100vh; background: #f0f4f8; overflow: hidden; }

/* ── Top bar ── */
.learn-topbar {
  height: 56px; background: #1a1f2e; display: flex; align-items: center;
  padding: 0 16px; gap: 12px; flex-shrink: 0; border-bottom: 1px solid rgba(255,255,255,.08);
}
.topbar-divider { width: 1px; height: 24px; background: rgba(255,255,255,.2); margin-right: 16px; flex-shrink: 0; }
.topbar-progress { display: flex; align-items: center; gap: 10px; }
.progress-label { color: #94a3b8; font-size: .78rem; white-space: nowrap; }
.progress-bar-wrap { width: 120px; height: 6px; background: rgba(255,255,255,.1); border-radius: 10px; overflow: hidden; }
.progress-bar-fill { height: 100%; background: linear-gradient(90deg,#1976d2,#42a5f5); border-radius: 10px; transition: width .4s; }
.progress-pct { color: #fff; font-size: .78rem; font-weight: 700; min-width: 32px; }

/* ── Body ── */
.learn-body { display: flex; flex: 1; overflow: hidden; }

/* ── Sidebar ── */
.learn-sidebar {
  width: 300px; min-width: 300px; background: #fff; border-right: 1px solid #e7edf6;
  overflow-y: auto; display: flex; flex-direction: column;
}
.sidebar-head { padding: 16px 16px 12px; font-size: .78rem; font-weight: 700; color: #64748b; text-transform: uppercase; letter-spacing: .08em; display: flex; align-items: center; border-bottom: 1px solid #f1f5f9; }
.sidebar-empty { display: flex; flex-direction: column; align-items: center; padding: 40px 16px; color: #94a3b8; gap: 6px; font-size: .85rem; text-align: center; }
.sidebar-empty p { font-weight: 600; color: #64748b; margin: 0; }
.sidebar-empty span { font-size: .78rem; color: #94a3b8; line-height: 1.5; }

.sidebar-lesson {
  display: flex; align-items: flex-start; gap: 12px; padding: 14px 16px;
  border-bottom: 1px solid #f8faff; cursor: pointer; transition: background .15s;
}
.sidebar-lesson:hover { background: #f8faff; }
.sidebar-lesson.is-active { background: #eff6ff; border-left: 3px solid #1976d2; }
.sidebar-lesson.is-done .lesson-name { color: #64748b; }

.lesson-status { flex-shrink: 0; margin-top: 2px; }
.status-done { width: 26px; height: 26px; border-radius: 50%; background: #22c55e; display: flex; align-items: center; justify-content: center; }
.status-active { width: 26px; height: 26px; border-radius: 50%; background: #1976d2; color: #fff; font-size: .75rem; font-weight: 700; display: flex; align-items: center; justify-content: center; }
.status-num { width: 26px; height: 26px; border-radius: 50%; background: #e8f0fe; color: #1976d2; font-size: .75rem; font-weight: 700; display: flex; align-items: center; justify-content: center; }

.lesson-info { flex: 1; min-width: 0; }
.lesson-name { font-size: .9rem; font-weight: 500; color: #1e293b; line-height: 1.4; }
.is-active .lesson-name { color: #1976d2; font-weight: 600; }
.lesson-meta-row { display: flex; align-items: center; gap: 6px; margin-top: 4px; }
.lesson-type-tag { display: inline-flex; align-items: center; gap: 2px; font-size: .7rem; font-weight: 600; padding: 2px 7px; border-radius: 50px; }
.lesson-type-tag.video { background: #e8f0fe; color: #1976d2; }
.lesson-type-tag.text { background: #f0fdf4; color: #16a34a; }
.lesson-dur { font-size: .75rem; color: #94a3b8; margin-left: auto; }

/* ── Main area ── */
.learn-main { flex: 1; overflow-y: auto; background: #f6f8fb; }
.learn-center { display: flex; flex-direction: column; align-items: center; justify-content: center; min-height: 60vh; color: #94a3b8; gap: 12px; text-align: center; }
.learn-center h3 { font-size: 1.2rem; font-weight: 700; color: #475569; margin: 0; }
.learn-center p { font-size: .9rem; margin: 0; }

/* ── No content state ── */
.no-content-state { display: flex; align-items: center; justify-content: center; min-height: calc(100vh - 56px); background: #f6f8fb; }
.no-content-inner { max-width: 520px; text-align: center; padding: 40px 24px; }
.no-content-icon { width: 96px; height: 96px; border-radius: 50%; background: linear-gradient(135deg, #e8f0fe, #dbeafe); display: flex; align-items: center; justify-content: center; margin: 0 auto 24px; }
.no-content-inner h2 { font-size: 1.6rem; font-weight: 800; color: #1e293b; margin-bottom: 10px; }
.no-content-inner p { color: #64748b; font-size: .95rem; line-height: 1.7; margin-bottom: 28px; }
.no-content-steps { display: flex; flex-direction: column; gap: 12px; margin-bottom: 32px; text-align: left; }
.step-card { display: flex; align-items: center; gap: 14px; background: #fff; border: 1px solid #e7edf6; border-radius: 14px; padding: 14px 18px; }
.step-card strong { display: block; font-size: .9rem; font-weight: 700; color: #1e293b; margin-bottom: 2px; }
.step-card span { font-size: .82rem; color: #64748b; }

/* ── Welcome state ── */
.welcome-state { display: flex; align-items: center; justify-content: center; min-height: calc(100vh - 56px); background: linear-gradient(135deg, #f0f6ff 0%, #f6f8fb 100%); }
.welcome-inner { max-width: 540px; text-align: center; padding: 40px 24px; }
.welcome-hero { margin-bottom: 32px; }
.welcome-play-ring {
  width: 120px; height: 120px; border-radius: 50%;
  background: rgba(25,118,210,.08);
  display: flex; align-items: center; justify-content: center;
  margin: 0 auto;
  animation: pulse-ring 2s ease-in-out infinite;
}
.welcome-play-btn {
  width: 80px; height: 80px; border-radius: 50%;
  background: linear-gradient(135deg, #1976d2, #42a5f5);
  display: flex; align-items: center; justify-content: center;
  cursor: pointer;
  box-shadow: 0 8px 32px rgba(25,118,210,.4);
  transition: transform .2s, box-shadow .2s;
}
.welcome-play-btn:hover { transform: scale(1.08); box-shadow: 0 12px 40px rgba(25,118,210,.5); }
@keyframes pulse-ring {
  0%, 100% { box-shadow: 0 0 0 0 rgba(25,118,210,.2); }
  50% { box-shadow: 0 0 0 20px rgba(25,118,210,0); }
}
.welcome-inner h2 { font-size: 1.7rem; font-weight: 800; color: #1e293b; margin-bottom: 10px; }
.welcome-inner p { color: #64748b; font-size: .95rem; line-height: 1.7; margin-bottom: 28px; }
.welcome-stats { display: flex; align-items: center; justify-content: center; gap: 0; background: #fff; border: 1px solid #e7edf6; border-radius: 16px; padding: 16px 24px; margin-bottom: 28px; }
.wstat { display: flex; flex-direction: column; align-items: center; gap: 4px; padding: 0 24px; }
.wstat strong { font-size: 1.1rem; font-weight: 800; color: #1e293b; }
.wstat span { font-size: .78rem; color: #94a3b8; }
.wstat-divider { width: 1px; height: 40px; background: #e7edf6; }

/* ── Lesson area ── */
.lesson-area { max-width: 860px; margin: 0 auto; padding: 32px 28px 48px; }

.lesson-header { margin-bottom: 28px; }
.lesson-breadcrumb { display: flex; align-items: center; gap: 10px; font-size: .8rem; color: #94a3b8; margin-bottom: 8px; }
.done-badge { display: inline-flex; align-items: center; gap: 4px; background: #dcfce7; color: #16a34a; font-weight: 600; padding: 2px 10px; border-radius: 50px; }
.lesson-title { font-size: 1.6rem; font-weight: 800; color: #1e293b; line-height: 1.25; margin: 0 0 10px; }
.lesson-meta { display: flex; flex-wrap: wrap; gap: 14px; font-size: .84rem; color: #64748b; }
.lesson-meta span { display: flex; align-items: center; gap: 4px; }

/* ── Content blocks ── */
.content-block { margin-bottom: 28px; }
.content-block-label { font-size: .75rem; font-weight: 700; color: #64748b; text-transform: uppercase; letter-spacing: .08em; margin-bottom: 10px; display: flex; align-items: center; }

/* Video */
.video-wrap { border-radius: 16px; overflow: hidden; box-shadow: 0 8px 40px rgba(25,118,210,.15); }
.video-player { width: 100%; display: block; background: #000; max-height: 480px; }
.video-iframe-wrap { position: relative; padding-bottom: 56.25%; background: #000; }
.video-iframe { position: absolute; top: 0; left: 0; width: 100%; height: 100%; }

/* Text content */
.content-text { background: #fff; border: 1px solid #e7edf6; border-radius: 16px; padding: 28px; box-shadow: 0 2px 12px rgba(25,118,210,.05); }

/* Attachment */
.attachment-card { background: #fff; border: 1px solid #e7edf6; border-radius: 16px; padding: 20px 24px; display: flex; align-items: center; gap: 16px; }
.attachment-info { flex: 1; }
.attachment-name { font-size: .95rem; font-weight: 600; color: #1e293b; }
.attachment-ext { font-size: .78rem; color: #94a3b8; text-transform: uppercase; margin-top: 2px; }

/* ── Actions ── */
.lesson-actions { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin-top: 32px; padding-top: 24px; border-top: 1px solid #e7edf6; }
.action-center { flex: 1; display: flex; justify-content: center; }
.completed-badge { display: flex; align-items: center; font-size: .95rem; font-weight: 600; color: #16a34a; background: #dcfce7; padding: 10px 20px; border-radius: 50px; }

/* ── Rich text ── */
.lesson-content { color: #334155; line-height: 1.85; font-size: 15px; }
.lesson-content :deep(h1) { font-size: 1.5em; font-weight: 800; margin: 16px 0 8px; color: #1e293b; }
.lesson-content :deep(h2) { font-size: 1.25em; font-weight: 700; margin: 14px 0 6px; color: #1e293b; }
.lesson-content :deep(h3) { font-size: 1.1em; font-weight: 700; margin: 12px 0 4px; color: #1e293b; }
.lesson-content :deep(p) { margin: 0 0 12px; }
.lesson-content :deep(ul), .lesson-content :deep(ol) { padding-left: 24px; margin: 8px 0 12px; }
.lesson-content :deep(li) { margin-bottom: 5px; }
.lesson-content :deep(blockquote) { border-left: 4px solid #1976d2; padding: 10px 16px; background: #f0f6ff; margin: 12px 0; border-radius: 0 8px 8px 0; color: #475569; }
.lesson-content :deep(pre) { background: #1e293b; color: #e2e8f0; padding: 16px 20px; border-radius: 12px; font-family: monospace; overflow-x: auto; margin: 12px 0; font-size: 0.9em; }
.lesson-content :deep(code) { background: #f1f5f9; padding: 2px 6px; border-radius: 4px; font-family: monospace; font-size: 0.88em; color: #e11d48; }
.lesson-content :deep(a) { color: #1976d2; text-decoration: underline; }
.lesson-content :deep(hr) { border: none; border-top: 2px solid #e7edf6; margin: 16px 0; }
.lesson-content :deep(strong) { font-weight: 700; color: #1e293b; }
</style>
