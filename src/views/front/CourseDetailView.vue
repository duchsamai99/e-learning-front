<template>
  <div v-if="courses.current" class="course-detail-page">

    <!-- ── Hero Banner ── -->
    <div class="course-hero">
      <div class="course-hero-bg" :style="courses.current.thumbnail ? `background-image:url(${courses.current.thumbnail})` : ''" />
      <div class="course-hero-overlay" />
      <v-container style="max-width:1200px;position:relative;z-index:1" class="py-10">
        <v-row align="end">
          <v-col cols="12" md="8">
            <div class="d-flex align-center gap-2 mb-3">
              <v-chip :color="levelColor" variant="elevated" size="small" class="text-capitalize font-weight-bold">
                {{ courses.current.level }}
              </v-chip>
              <v-chip color="white" variant="tonal" size="small">
                <v-icon icon="mdi-tag" size="14" class="mr-1" />
                {{ courses.current.category_name || 'Uncategorized' }}
              </v-chip>
            </div>

            <h1 class="hero-title">{{ courses.current.title }}</h1>
            <p class="hero-desc">{{ courses.current.description }}</p>

            <div class="hero-meta">
              <span class="meta-item">
                <v-icon icon="mdi-account" size="16" />
                {{ courses.current.instructor_name }}
              </span>
              <span class="meta-item">
                <v-icon icon="mdi-account-group" size="16" />
                {{ courses.current.enrollment_count }} students
              </span>
              <span class="meta-item">
                <v-rating :model-value="courses.current.avg_rating" readonly density="compact" size="14" color="amber" half-increments />
                <span class="ml-1">{{ courses.current.avg_rating?.toFixed(1) }} ({{ courses.current.review_count }} reviews)</span>
              </span>
            </div>
          </v-col>
        </v-row>
      </v-container>
    </div>

    <!-- ── Body ── -->
    <v-container style="max-width:1200px" class="py-8">
      <v-row>
        <!-- Left: Content -->
        <v-col cols="12" md="8">

          <!-- Payment Required Banner -->
          <div v-if="paymentRequired" class="payment-banner mb-6">
            <div class="payment-banner-icon">
              <v-icon icon="mdi-lock" size="32" color="white" />
            </div>
            <div class="payment-banner-text">
              <strong>Payment Required</strong>
              <p>You need to enroll in this course before you can access the lessons. Please complete your payment to start learning.</p>
            </div>
            <v-btn color="white" variant="elevated" prepend-icon="mdi-school" rounded="lg" @click="doEnroll" :loading="enrolling">
              Enroll Now
            </v-btn>
          </div>

          <!-- Course Content -->
          <div class="section-card mb-6">
            <div class="section-card-header">
              <div class="d-flex align-center gap-2">
                <div class="header-icon"><v-icon icon="mdi-book-open-variant" size="20" color="white" /></div>
                <div>
                  <h2 class="section-card-title">Course Content</h2>
                  <span class="section-card-sub">{{ courses.current.lessons?.length || 0 }} lessons · {{ totalDuration }}</span>
                </div>
              </div>
            </div>

            <div v-if="!courses.current.lessons?.length" class="empty-state">
              <v-icon icon="mdi-book-outline" size="48" color="grey-lighten-2" />
              <p>No lessons added yet.</p>
            </div>

            <div v-else class="lesson-list">
              <div
                v-for="(lesson, i) in courses.current.lessons"
                :key="lesson.id"
                class="lesson-row"
                :class="{ 'lesson-row-alt': i % 2 === 1 }"
              >
                <div class="lesson-num">{{ i + 1 }}</div>
                <div class="lesson-info">
                  <span class="lesson-title">{{ lesson.title }}</span>
                </div>
                <div class="lesson-right">
                  <v-chip v-if="enrolled" size="x-small" color="success" variant="tonal" prepend-icon="mdi-play-circle">Watch</v-chip>
                  <span class="lesson-dur">{{ formatDuration(lesson.duration) }}</span>
                </div>
              </div>
            </div>
          </div>

          <!-- Reviews -->
          <div class="section-card">
            <div class="section-card-header">
              <div class="d-flex align-center gap-2">
                <div class="header-icon amber-icon"><v-icon icon="mdi-star" size="20" color="white" /></div>
                <div>
                  <h2 class="section-card-title">Student Reviews</h2>
                  <span class="section-card-sub">{{ reviews.length }} review{{ reviews.length !== 1 ? 's' : '' }}</span>
                </div>
              </div>
              <div v-if="reviews.length" class="rating-summary">
                <span class="rating-big">{{ Number(courses.current.avg_rating).toFixed(1) }}</span>
                <v-rating :model-value="courses.current.avg_rating" readonly density="compact" size="16" color="amber" half-increments />
              </div>
            </div>

            <!-- Write review -->
            <div v-if="enrolled && auth.isAuthenticated" class="write-review">
              <h3 class="write-review-title">Write a Review</h3>
              <div class="d-flex align-center gap-2 mb-3">
                <span class="text-body-2 text-grey">Your Rating:</span>
                <v-rating v-model="reviewForm.rating" density="compact" size="30" color="amber" hover />
                <span class="text-body-2 text-grey">({{ reviewForm.rating }}/5)</span>
              </div>
              <v-textarea v-model="reviewForm.comment" label="Share your experience..." variant="outlined" rows="3" rounded="lg" hide-details class="mb-3" />
              <v-btn color="primary" :loading="submittingReview" :disabled="!reviewForm.rating" prepend-icon="mdi-send" rounded="lg" @click="submitReview">
                Submit Review
              </v-btn>
            </div>
            <v-alert v-else-if="auth.isAuthenticated && !enrolled" type="info" variant="tonal" rounded="lg" class="ma-4" density="compact">
              Enroll in this course to leave a review.
            </v-alert>
            <v-alert v-else-if="!auth.isAuthenticated" type="info" variant="tonal" rounded="lg" class="ma-4" density="compact">
              <router-link to="/login" class="text-primary font-weight-bold">Login</router-link> and enroll to leave a review.
            </v-alert>

            <!-- Reviews list -->
            <div v-if="reviews.length === 0" class="empty-state">
              <v-icon icon="mdi-star-outline" size="48" color="grey-lighten-2" />
              <p>No reviews yet. Be the first!</p>
            </div>
            <div v-else class="reviews-list">
              <div v-for="review in reviews" :key="review.id" class="review-item">
                <v-avatar color="primary" size="42">
                  <span class="text-white font-weight-bold">{{ review.user_name?.charAt(0).toUpperCase() }}</span>
                </v-avatar>
                <div class="review-body">
                  <div class="review-header">
                    <strong>{{ review.user_name }}</strong>
                    <v-rating :model-value="review.rating" readonly density="compact" size="14" color="amber" />
                    <span class="review-date">{{ formatDate(review.created_at) }}</span>
                  </div>
                  <p class="review-comment">{{ review.comment }}</p>
                </div>
              </div>
            </div>
          </div>

        </v-col>

        <!-- Right: Sidebar -->
        <v-col cols="12" md="4">
          <div class="sidebar-card">
            <!-- Thumbnail -->
            <div class="sidebar-thumb">
              <img :src="courses.current.thumbnail || 'https://picsum.photos/seed/' + courses.current.id + '/400/220'" alt="" />
              <div class="sidebar-thumb-overlay">
                <v-icon icon="mdi-play-circle" size="56" color="white" style="opacity:.9" />
              </div>
            </div>

            <div class="sidebar-body">
              <!-- Price -->
              <div class="sidebar-price">
                {{ courses.current.price > 0 ? '$' + Number(courses.current.price).toFixed(2) : 'Free' }}
              </div>
              <div class="sidebar-price-sub">One-time payment · Full lifetime access</div>

              <!-- CTA -->
              <!-- Not logged in -->
              <v-btn v-if="!auth.isAuthenticated" block color="primary" size="large" rounded="lg" class="mb-2 mt-4" to="/login" prepend-icon="mdi-login">
                Login to Enroll
              </v-btn>

              <!-- Logged in, not enrolled, course is FREE -->
              <v-btn
                v-else-if="!enrolled && courses.current.price == 0"
                block color="primary" size="large" rounded="lg" class="mb-2 mt-4"
                :loading="enrolling" prepend-icon="mdi-school" @click="doEnroll"
              >
                Enroll for Free
              </v-btn>

              <!-- Logged in, not enrolled, course is PAID -->
              <div v-else-if="!enrolled && courses.current.price > 0" class="mt-4">
                <v-btn block color="warning" size="large" rounded="lg" class="mb-2" prepend-icon="mdi-credit-card" :to="`/courses/${courses.current.id}/checkout`">
                  Pay &amp; Enroll — ${{ Number(courses.current.price).toFixed(2) }}
                </v-btn>
                <div class="pay-guarantee">
                  <v-icon icon="mdi-shield-check" size="14" color="success" class="mr-1" />
                  30-day money-back guarantee
                </div>
              </div>

              <!-- Enrolled → Continue -->
              <v-btn
                v-else-if="enrolled"
                block color="success" size="large" rounded="lg" class="mb-2 mt-4"
                variant="elevated" :to="`/courses/${courses.current.id}/learn`"
                prepend-icon="mdi-play-circle"
              >
                Continue Learning
              </v-btn>

              <div class="sidebar-divider" />

              <!-- Includes -->
              <div class="sidebar-includes-title">This course includes:</div>
              <div v-for="item in courseIncludes" :key="item.text" class="sidebar-include-row">
                <div class="include-icon-wrap">
                  <v-icon :icon="item.icon" size="18" :color="item.color" />
                </div>
                <span>{{ item.text }}</span>
              </div>
            </div>
          </div>
        </v-col>
      </v-row>
    </v-container>

    <v-snackbar v-model="snackbar.show" :color="snackbar.color" timeout="3000" location="top">
      {{ snackbar.text }}
    </v-snackbar>
  </div>

  <div v-else class="d-flex justify-center align-center" style="min-height:60vh">
    <v-progress-circular indeterminate color="primary" size="52" />
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useCoursesStore } from '@/stores/courses';
import { useAuthStore } from '@/stores/auth';
import { coursesApi, usersApi } from '@/api';

const route = useRoute();
const router = useRouter();
const courses = useCoursesStore();
const paymentRequired = computed(() => route.query.payment_required === '1');
const auth = useAuthStore();

const reviews = ref([]);
const enrolled = ref(false);
const enrolling = ref(false);
const submittingReview = ref(false);
const snackbar = ref({ show: false, text: '', color: 'success' });
const reviewForm = ref({ rating: 0, comment: '' });

const levelColor = computed(() => ({ beginner: 'success', intermediate: 'warning', advanced: 'error' }[courses.current?.level] || 'primary'));

const totalDuration = computed(() => {
  const total = courses.current?.lessons?.reduce((s, l) => s + (l.duration || 0), 0) || 0;
  if (!total) return '';
  return total >= 60 ? `${Math.floor(total / 60)}h ${total % 60}m total` : `${total}m total`;
});

const courseIncludes = computed(() => [
  { icon: 'mdi-book-open-variant', text: `${courses.current?.lessons?.length || 0} lessons`, color: 'primary' },
  { icon: 'mdi-infinity', text: 'Full lifetime access', color: 'success' },
  { icon: 'mdi-certificate-outline', text: 'Certificate of completion', color: 'warning' },
  { icon: 'mdi-devices', text: 'Access on all devices', color: 'info' },
]);

function formatDuration(mins) {
  if (!mins) return '';
  return mins >= 60 ? `${Math.floor(mins / 60)}h ${mins % 60}m` : `${mins}m`;
}

function formatDate(d) {
  return d ? new Date(d).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' }) : '';
}

async function doEnroll() {
  enrolling.value = true;
  try {
    await courses.enroll(route.params.id);
    enrolled.value = true;
    snackbar.value = { show: true, text: 'Enrolled successfully! Start learning now.', color: 'success' };
  } catch (err) {
    snackbar.value = { show: true, text: err.response?.data?.message || 'Failed to enroll', color: 'error' };
  } finally { enrolling.value = false; }
}

async function submitReview() {
  if (!reviewForm.value.rating) return;
  submittingReview.value = true;
  try {
    await coursesApi.addReview(route.params.id, reviewForm.value);
    const [reviewsRes] = await Promise.all([coursesApi.reviews(route.params.id), courses.fetchCourse(route.params.id)]);
    reviews.value = reviewsRes.data;
    reviewForm.value = { rating: 0, comment: '' };
    snackbar.value = { show: true, text: 'Review submitted. Thank you!', color: 'success' };
  } catch (err) {
    snackbar.value = { show: true, text: err.response?.data?.message || 'Failed to submit review', color: 'error' };
  } finally { submittingReview.value = false; }
}

async function checkEnrolled() {
  if (!auth.isAuthenticated) return;
  try {
    const { data } = await usersApi.enrollments();
    enrolled.value = data.some(e => e.course_id === Number(route.params.id));
  } catch {}
}

onMounted(async () => {
  await courses.fetchCourse(route.params.id);
  const { data } = await coursesApi.reviews(route.params.id);
  reviews.value = data;
  checkEnrolled();
});
</script>

<style scoped>
.course-detail-page { background: #f6f8fb; min-height: 100vh; }

/* Payment banner */
.payment-banner { background: linear-gradient(135deg,#e53935,#c62828); border-radius: 16px; padding: 20px 24px; display: flex; align-items: center; gap: 16px; }
.payment-banner-icon { width: 56px; height: 56px; border-radius: 50%; background: rgba(255,255,255,.2); display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
.payment-banner-text { flex: 1; color: #fff; }
.payment-banner-text strong { display: block; font-size: 1rem; font-weight: 700; margin-bottom: 4px; }
.payment-banner-text p { margin: 0; font-size: .88rem; opacity: .9; line-height: 1.5; }

/* ── Hero ── */
.course-hero { position: relative; background: #0b2a5c; overflow: hidden; min-height: 300px; display: flex; align-items: center; padding-top: 76px; }
.course-hero-bg { position: absolute; inset: 0; background-size: cover; background-position: center; filter: blur(2px) brightness(.35); transform: scale(1.05); }
.course-hero-overlay { position: absolute; inset: 0; background: linear-gradient(135deg, rgba(7,35,90,.88) 0%, rgba(10,60,130,.75) 60%, rgba(10,100,120,.65) 100%); }
.hero-title { font-size: clamp(1.6rem, 3vw, 2.4rem); font-weight: 800; color: #fff; line-height: 1.2; margin-bottom: 12px; }
.hero-desc { color: rgba(255,255,255,.82); font-size: 1rem; line-height: 1.7; margin-bottom: 20px; max-width: 680px; }
.hero-meta { display: flex; flex-wrap: wrap; gap: 16px; align-items: center; }
.meta-item { display: flex; align-items: center; gap: 6px; color: rgba(255,255,255,.85); font-size: .88rem; }

/* ── Section card ── */
.section-card { background: #fff; border-radius: 20px; border: 1px solid #e7edf6; overflow: hidden; box-shadow: 0 2px 16px rgba(25,118,210,.06); }
.section-card-header { display: flex; align-items: center; justify-content: space-between; padding: 20px 24px; border-bottom: 1px solid #f1f5f9; }
.header-icon { width: 40px; height: 40px; border-radius: 12px; background: linear-gradient(135deg,#1976d2,#42a5f5); display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
.amber-icon { background: linear-gradient(135deg,#f57f17,#ffb300) !important; }
.section-card-title { font-size: 1.05rem; font-weight: 700; color: #1e293b; margin: 0; }
.section-card-sub { font-size: .8rem; color: #94a3b8; }
.gap-2 { gap: 8px; }

/* ── Lesson list ── */
.lesson-list { }
.lesson-row { display: flex; align-items: center; gap: 12px; padding: 14px 24px; border-bottom: 1px solid #f8faff; transition: background .15s; }
.lesson-row:last-child { border-bottom: none; }
.lesson-row:hover { background: #f8faff; }
.lesson-row-alt { background: #fafbff; }
.lesson-num { width: 28px; height: 28px; border-radius: 50%; background: #e8f0fe; color: #1976d2; font-size: .78rem; font-weight: 700; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
.lesson-info { flex: 1; }
.lesson-title { font-size: .9rem; font-weight: 500; color: #1e293b; }
.lesson-right { display: flex; align-items: center; gap: 8px; }
.lesson-dur { font-size: .78rem; color: #94a3b8; min-width: 36px; text-align: right; }

/* ── Rating summary ── */
.rating-summary { display: flex; align-items: center; gap: 8px; }
.rating-big { font-size: 2rem; font-weight: 800; color: #f57f17; line-height: 1; }

/* ── Write review ── */
.write-review { padding: 20px 24px; background: #f0f6ff; border-bottom: 1px solid #e7edf6; }
.write-review-title { font-size: 1rem; font-weight: 700; color: #1e293b; margin-bottom: 12px; }

/* ── Reviews list ── */
.reviews-list { padding: 8px 0; }
.review-item { display: flex; gap: 14px; padding: 16px 24px; border-bottom: 1px solid #f1f5f9; }
.review-item:last-child { border-bottom: none; }
.review-body { flex: 1; }
.review-header { display: flex; align-items: center; gap: 10px; margin-bottom: 6px; flex-wrap: wrap; }
.review-header strong { font-size: .95rem; color: #1e293b; }
.review-date { font-size: .78rem; color: #94a3b8; margin-left: auto; }
.review-comment { font-size: .9rem; color: #475569; line-height: 1.65; margin: 0; }

/* ── Empty state ── */
.empty-state { display: flex; flex-direction: column; align-items: center; padding: 40px 20px; color: #94a3b8; gap: 10px; }
.empty-state p { margin: 0; font-size: .95rem; }

/* ── Sidebar ── */
.sidebar-card { background: #fff; border-radius: 20px; border: 1px solid #e7edf6; overflow: hidden; box-shadow: 0 8px 40px rgba(25,118,210,.12); position: sticky; top: 84px; }
.sidebar-thumb { position: relative; height: 200px; overflow: hidden; cursor: pointer; }
.sidebar-thumb img { width: 100%; height: 100%; object-fit: cover; transition: transform .4s; }
.sidebar-thumb:hover img { transform: scale(1.05); }
.sidebar-thumb-overlay { position: absolute; inset: 0; background: rgba(0,0,0,.3); display: flex; align-items: center; justify-content: center; }
.sidebar-body { padding: 24px; }
.sidebar-price { font-size: 2.2rem; font-weight: 800; color: #1976d2; line-height: 1; }
.sidebar-price-sub { font-size: .8rem; color: #94a3b8; margin-top: 4px; }
.sidebar-divider { height: 1px; background: #f1f5f9; margin: 20px 0; }
.sidebar-includes-title { font-size: .88rem; font-weight: 700; color: #1e293b; margin-bottom: 12px; }
.sidebar-include-row { display: flex; align-items: center; gap: 10px; margin-bottom: 10px; font-size: .88rem; color: #475569; }
.include-icon-wrap { width: 32px; height: 32px; border-radius: 8px; background: #f0f6ff; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
.pay-guarantee { display: flex; align-items: center; justify-content: center; font-size: .78rem; color: #64748b; margin-top: 6px; }
</style>
