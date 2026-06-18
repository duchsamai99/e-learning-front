<template>
  <v-container style="max-width:900px" class="py-8">

    <div v-if="loading" class="text-center py-16">
      <v-progress-circular indeterminate color="primary" size="48" />
    </div>

    <v-alert v-else-if="error" type="error" rounded="lg">{{ error }}</v-alert>

    <template v-else-if="cert">
      <!-- Action bar -->
      <div class="d-flex align-center justify-space-between mb-4 no-print">
        <v-btn variant="text" prepend-icon="mdi-arrow-left" :to="`/courses/${cert.course_id}`">
          Back to Course
        </v-btn>
        <div style="gap:8px" class="d-flex">
          <v-btn color="primary" prepend-icon="mdi-printer" @click="print">Print / Save PDF</v-btn>
          <v-btn variant="outlined" prepend-icon="mdi-share-variant" @click="share">Share</v-btn>
        </div>
      </div>

      <!-- Certificate -->
      <div ref="certEl" id="certificate">
        <div class="cert-container">
          <!-- Top border decoration -->
          <div class="cert-border-top" />

          <!-- Header -->
          <div class="cert-header">
            <div class="cert-logo">
              <v-icon icon="mdi-school" size="48" color="white" />
            </div>
            <div class="cert-platform">E-Learning Platform</div>
          </div>

          <!-- Title -->
          <div class="cert-title-section">
            <div class="cert-subtitle">CERTIFICATE OF COMPLETION</div>
            <div class="cert-presents">This is to certify that</div>
          </div>

          <!-- Student name -->
          <div class="cert-name">{{ cert.user_name }}</div>

          <!-- Body text -->
          <div class="cert-body">
            has successfully completed the course
          </div>

          <!-- Course name -->
          <div class="cert-course">{{ cert.course_title }}</div>

          <div class="cert-meta">
            <span>Level: <strong>{{ capitalize(cert.level) }}</strong></span>
            &nbsp;·&nbsp;
            <span>Score: <strong>{{ cert.score }}%</strong></span>
            &nbsp;·&nbsp;
            <span>Instructor: <strong>{{ cert.instructor_name }}</strong></span>
          </div>

          <!-- Divider -->
          <div class="cert-divider" />

          <!-- Footer -->
          <div class="cert-footer">
            <div class="cert-sign-block">
              <div class="cert-sign-line" />
              <div class="cert-sign-name">{{ cert.instructor_name }}</div>
              <div class="cert-sign-role">Course Instructor</div>
            </div>
            <div class="cert-seal">
              <v-icon icon="mdi-seal" size="64" color="#c9a84c" />
            </div>
            <div class="cert-sign-block">
              <div class="cert-sign-line" />
              <div class="cert-sign-name">E-Learning Platform</div>
              <div class="cert-sign-role">Issued: {{ formatDate(cert.issued_at) }}</div>
            </div>
          </div>

          <!-- Certificate No -->
          <div class="cert-number">Certificate No: {{ cert.certificate_no }}</div>

          <!-- Bottom border -->
          <div class="cert-border-bottom" />
        </div>
      </div>
    </template>
  </v-container>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useRoute } from 'vue-router';
import { quizApi } from '@/api';

const route    = useRoute();
const courseId = route.params.id;
const cert     = ref(null);
const loading  = ref(true);
const error    = ref('');

function capitalize(s) { return s ? s.charAt(0).toUpperCase() + s.slice(1) : ''; }
function formatDate(d) {
  return d ? new Date(d).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }) : '';
}

function print() { window.print(); }

function share() {
  if (navigator.share) {
    navigator.share({ title: 'My Certificate', text: `I completed ${cert.value.course_title}!`, url: window.location.href });
  } else {
    navigator.clipboard.writeText(window.location.href);
    alert('Link copied to clipboard!');
  }
}

onMounted(async () => {
  try {
    const { data } = await quizApi.certificate(courseId);
    cert.value = data;
  } catch (err) {
    error.value = err.response?.status === 404
      ? 'Certificate not found. Complete the quiz to earn your certificate.'
      : 'Failed to load certificate.';
  } finally {
    loading.value = false;
  }
});
</script>

<style scoped>
#certificate { font-family: 'Georgia', serif; }

.cert-container {
  background: #fffdf4;
  border: 12px solid #c9a84c;
  border-radius: 8px;
  padding: 0;
  position: relative;
  overflow: hidden;
  box-shadow: 0 8px 40px rgba(0,0,0,0.15);
}

.cert-border-top {
  height: 8px;
  background: linear-gradient(90deg, #1976D2, #c9a84c, #1976D2);
}
.cert-border-bottom {
  height: 8px;
  background: linear-gradient(90deg, #1976D2, #c9a84c, #1976D2);
}

.cert-header {
  background: linear-gradient(135deg, #1976D2, #1565C0);
  padding: 24px 40px;
  display: flex;
  align-items: center;
  gap: 14px;
}
.cert-platform {
  color: white;
  font-size: 22px;
  font-weight: bold;
  letter-spacing: 2px;
}

.cert-title-section {
  text-align: center;
  padding: 28px 40px 10px;
}
.cert-subtitle {
  font-size: 13px;
  letter-spacing: 5px;
  color: #888;
  margin-bottom: 10px;
}
.cert-presents {
  font-size: 16px;
  color: #555;
  font-style: italic;
}

.cert-name {
  text-align: center;
  font-size: 42px;
  font-weight: bold;
  color: #1565C0;
  padding: 8px 40px;
  font-family: 'Georgia', serif;
}

.cert-body {
  text-align: center;
  font-size: 16px;
  color: #555;
  font-style: italic;
  margin-bottom: 6px;
}

.cert-course {
  text-align: center;
  font-size: 26px;
  font-weight: bold;
  color: #333;
  padding: 4px 40px 10px;
}

.cert-meta {
  text-align: center;
  font-size: 14px;
  color: #777;
  padding: 0 40px 20px;
}

.cert-divider {
  height: 2px;
  background: linear-gradient(90deg, transparent, #c9a84c, transparent);
  margin: 0 60px 24px;
}

.cert-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 60px 16px;
}

.cert-sign-block { text-align: center; flex: 1; }
.cert-sign-line {
  border-top: 2px solid #333;
  width: 160px;
  margin: 0 auto 6px;
}
.cert-sign-name { font-size: 14px; font-weight: bold; color: #333; }
.cert-sign-role { font-size: 12px; color: #888; }

.cert-seal { text-align: center; flex: 0 0 80px; }

.cert-number {
  text-align: center;
  font-size: 11px;
  color: #aaa;
  letter-spacing: 2px;
  padding: 0 0 14px;
}

@media print {
  .no-print { display: none !important; }
  body * { visibility: hidden; }
  #certificate, #certificate * { visibility: visible; }
  #certificate { position: fixed; top: 0; left: 0; width: 100%; }
  .v-container { padding: 0 !important; max-width: 100% !important; }
}
</style>
