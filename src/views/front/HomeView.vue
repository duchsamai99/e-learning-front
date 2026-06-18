<template>
  <div class="home-page">

    <!-- ── HERO ── -->
    <section class="hero-section">
      <video :key="heroVideo" class="hero-video" autoplay muted loop playsinline :poster="heroPoster">
        <source :src="heroVideo" />
      </video>
      <div class="hero-overlay" />
      <div class="hero-content">
        <v-container class="hero-container">
          <v-chip color="white" variant="tonal" class="mb-5 hero-chip">
            <v-icon icon="mdi-sparkles" size="18" class="mr-2" />
            Online courses &amp; live classes
          </v-chip>
          <h1 class="hero-title">Learn skills that move your career forward.</h1>
          <p class="hero-copy">
            Build practical knowledge with expert-led courses, guided lessons, quizzes,
            and in-person class sessions designed for steady progress.
          </p>
          <div class="hero-actions">
            <v-btn size="large" color="white" variant="elevated" to="/courses" prepend-icon="mdi-laptop" rounded="lg">
              Online Courses
            </v-btn>
            <v-btn size="large" color="white" variant="outlined" to="/classes" prepend-icon="mdi-school" rounded="lg">
              In-Person Classes
            </v-btn>
            <v-btn v-if="!auth.isAuthenticated" size="large" color="white" variant="text" to="/register" append-icon="mdi-arrow-right" rounded="lg">
              Get Started Free
            </v-btn>
          </div>
        </v-container>
      </div>
      <!-- Scroll indicator -->
      <div class="scroll-indicator">
        <v-icon icon="mdi-chevron-double-down" color="white" size="28" class="bounce" />
      </div>
    </section>

    <!-- ── FEATURED COURSES ── -->
    <section class="courses-section">
      <v-container class="section-container">

        <!-- Header -->
        <div class="courses-header">
          <div>
            <span class="section-kicker">Explore by Topic</span>
            <h2 class="section-title" style="text-align:left">Featured Courses</h2>
            <p class="section-desc" style="text-align:left">Handpicked courses loved by thousands of learners</p>
          </div>
        </div>

        <!-- Category tabs -->
        <div class="category-tabs-wrap">
          <div class="category-tabs">
            <button v-for="cat in categoryTabs" :key="cat.label" class="cat-tab" :class="{ active: activeCategory === cat.label }" @click="selectCategory(cat.label)">
              <v-icon :icon="cat.icon" size="15" class="mr-1" />{{ cat.label }}
            </button>
          </div>
        </div>

        <!-- ── Online Courses ── -->
        <div class="sub-section-head">
          <div class="sub-head-left">
            <div class="sub-icon online"><v-icon icon="mdi-laptop" size="18" color="white" /></div>
            <div>
              <h3>Online Courses</h3>
              <span>Self-paced · Learn anytime, anywhere</span>
            </div>
          </div>
          <v-btn to="/courses" variant="text" color="primary" size="small" append-icon="mdi-arrow-right">View All</v-btn>
        </div>

        <v-row v-if="coursesStore.loading">
          <v-col v-for="i in 4" :key="i" cols="12" sm="6" md="4"><v-skeleton-loader type="image, article, actions" /></v-col>
        </v-row>
        <v-row v-else>
          <v-col v-for="course in filteredCourses" :key="course.id" cols="12" sm="6" md="4">
            <CourseCard :course="course" />
          </v-col>
          <v-col v-if="filteredCourses.length === 0" cols="12">
            <v-empty-state icon="mdi-book-off-outline" title="No courses in this category yet" text="Try another category or browse all." />
          </v-col>
        </v-row>

        <!-- ── In-Person Classes ── -->
        <div class="sub-section-head mt-10">
          <div class="sub-head-left">
            <div class="sub-icon inperson"><v-icon icon="mdi-school" size="18" color="white" /></div>
            <div>
              <h3>In-Person Classes</h3>
              <span>Live sessions · Expert instructors · Real classrooms</span>
            </div>
          </div>
          <v-btn to="/classes" variant="text" color="deep-purple" size="small" append-icon="mdi-arrow-right">View All</v-btn>
        </div>

        <v-row v-if="classesLoading">
          <v-col v-for="i in 3" :key="i" cols="12" sm="6" md="4"><v-skeleton-loader type="image, article, actions" /></v-col>
        </v-row>
        <v-row v-else>
          <v-col v-for="cls in featuredClasses" :key="cls.id" cols="12" sm="6" md="4">
            <v-card height="100%" class="d-flex flex-column" :to="`/classes/${cls.id}`" hover>
              <v-img
                :src="cls.thumbnail || 'https://picsum.photos/seed/class' + cls.id + '/400/200'"
                height="160"
                cover
              >
                <v-chip class="ma-2" color="deep-purple" size="small">{{ cls.level }}</v-chip>
              </v-img>

              <v-card-title class="text-body-1 font-weight-bold" style="white-space:normal">
                {{ cls.title }}
              </v-card-title>

              <v-card-subtitle>
                <v-icon size="small" icon="mdi-account" /> {{ cls.instructor_name }}
              </v-card-subtitle>

              <v-card-text class="flex-grow-1">
                <div class="d-flex align-center mb-1">
                  <v-icon icon="mdi-map-marker" size="small" color="deep-purple" class="mr-1" />
                  <span class="text-caption">In-Person</span>
                  <span class="mx-2 text-grey">·</span>
                  <v-icon icon="mdi-clock-outline" size="small" class="mr-1" />
                  <span class="text-caption">{{ cls.duration_hours ? cls.duration_hours + ' hrs/session' : 'Flexible' }}</span>
                </div>
                <v-chip size="small" variant="outlined" color="deep-purple">{{ cls.category_name || 'General' }}</v-chip>
              </v-card-text>

              <v-card-actions>
                <span class="text-h6 font-weight-bold text-deep-purple">
                  {{ cls.price > 0 ? '$' + Number(cls.price).toFixed(2) : 'Free' }}
                </span>
                <v-spacer />
                <span class="text-caption text-grey">{{ cls.max_students || 0 }} seats</span>
              </v-card-actions>
            </v-card>
          </v-col>
          <v-col v-if="featuredClasses.length === 0 && !classesLoading" cols="12">
            <v-empty-state icon="mdi-school-outline" title="No classes scheduled yet" text="Check back soon." />
          </v-col>
        </v-row>

      </v-container>
    </section>

    <!-- ── ABOUT US ── -->
    <section id="about" class="about-section">

      <!-- Company Profile -->
      <div id="about-profile" class="about-block">
        <v-container class="section-container">
          <v-row align="center" style="gap:0">
            <v-col cols="12" md="6">
              <div class="section-label left">
                <span class="section-kicker">Who We Are</span>
                <div class="label-line short" />
              </div>
              <h2 class="section-title left">Education should be accessible to everyone.</h2>
              <p class="about-copy">
                E-Learning is a modern platform built to connect passionate learners with expert instructors.
                We offer high-quality online courses and live in-person classes across web development,
                data science, design, business, and more.
              </p>
              <div class="about-stats">
                <div v-for="stat in aboutStats" :key="stat.label" class="astat">
                  <strong>{{ stat.value }}</strong>
                  <span>{{ stat.label }}</span>
                </div>
              </div>
            </v-col>
            <v-col cols="12" md="6">
              <div class="profile-visual">
                <div class="pv-card pv-card-1">
                  <v-icon icon="mdi-laptop" size="32" color="primary" class="mb-2" />
                  <strong>500+ Online Courses</strong>
                  <span>Learn at your own pace</span>
                </div>
                <div class="pv-card pv-card-2">
                  <v-icon icon="mdi-school" size="32" color="deep-purple" class="mb-2" />
                  <strong>100+ Live Classes</strong>
                  <span>Expert-led in-person sessions</span>
                </div>
                <div class="pv-card pv-card-3">
                  <v-icon icon="mdi-account-group" size="32" color="success" class="mb-2" />
                  <strong>10K+ Students</strong>
                  <span>Growing community</span>
                </div>
              </div>
            </v-col>
          </v-row>
        </v-container>
      </div>

      <!-- Vision & Mission -->
      <div id="about-mission" class="about-block mission-block">
        <v-container class="section-container">
          <div class="section-label">
            <div class="label-line" />
            <span class="section-kicker">Vision &amp; Mission</span>
            <div class="label-line" />
          </div>
          <h2 class="section-title">What drives us forward</h2>
          <v-row class="mt-6">
            <v-col cols="12" md="6">
              <div class="mission-card vision">
                <div class="mission-icon">
                  <v-icon icon="mdi-eye-outline" size="32" color="white" />
                </div>
                <h3>Our Vision</h3>
                <p>To be the leading education platform in Southeast Asia — making world-class learning accessible to everyone, everywhere.</p>
                <div class="mission-accent" style="background:#1976d2" />
              </div>
            </v-col>
            <v-col cols="12" md="6">
              <div class="mission-card mission">
                <div class="mission-icon green">
                  <v-icon icon="mdi-rocket-launch-outline" size="32" color="white" />
                </div>
                <h3>Our Mission</h3>
                <p>To empower individuals through high-quality, affordable online and in-person learning experiences that build real-world skills.</p>
                <div class="mission-accent" style="background:#2e7d32" />
              </div>
            </v-col>
          </v-row>
        </v-container>
      </div>

      <!-- Core Values -->
      <div id="about-values" class="about-block values-block">
        <v-container class="section-container">
          <div class="section-label">
            <div class="label-line" />
            <span class="section-kicker">Core Values</span>
            <div class="label-line" />
          </div>
          <h2 class="section-title">The principles we live by</h2>
          <v-row class="mt-6">
            <v-col v-for="val in values" :key="val.title" cols="12" sm="6" md="3">
              <div class="value-card">
                <div class="value-number">0{{ values.indexOf(val) + 1 }}</div>
                <v-avatar :color="val.color" size="56" class="mb-4">
                  <v-icon :icon="val.icon" size="28" color="white" />
                </v-avatar>
                <h4>{{ val.title }}</h4>
                <p>{{ val.desc }}</p>
              </div>
            </v-col>
          </v-row>
        </v-container>
      </div>

      <!-- Management Team -->
      <div id="about-team" class="about-block team-block">
        <v-container class="section-container">
          <div class="section-label">
            <div class="label-line" />
            <span class="section-kicker">Our Team</span>
            <div class="label-line" />
          </div>
          <h2 class="section-title">The people behind E-Learning</h2>
          <v-row justify="center" class="mt-6">
            <v-col v-for="member in team" :key="member.name" cols="12" sm="6" md="4">
              <div class="team-card">
                <div class="team-avatar-wrap">
                  <v-avatar :color="member.color" size="88">
                    <span class="text-h4 text-white font-weight-bold">{{ member.initials }}</span>
                  </v-avatar>
                  <div class="team-badge"><v-icon icon="mdi-check-decagram" color="primary" size="22" /></div>
                </div>
                <h4>{{ member.name }}</h4>
                <span class="team-role">{{ member.role }}</span>
                <p>{{ member.bio }}</p>
                <div class="team-socials">
                  <v-btn icon size="x-small" variant="tonal" color="primary"><v-icon>mdi-linkedin</v-icon></v-btn>
                  <v-btn icon size="x-small" variant="tonal" color="primary"><v-icon>mdi-twitter</v-icon></v-btn>
                </div>
              </div>
            </v-col>
          </v-row>
        </v-container>
      </div>

      <!-- Latest News -->
      <div id="about-news" class="about-block news-block">
        <v-container class="section-container">
          <div class="section-label">
            <div class="label-line" />
            <span class="section-kicker">Latest News</span>
            <div class="label-line" />
          </div>
          <h2 class="section-title">What's happening at E-Learning</h2>
          <v-row class="mt-6">
            <v-col v-for="(news, i) in latestNews" :key="news.title" cols="12" md="4">
              <div class="news-card" :class="{ featured: i === 0 }">
                <div class="news-number">{{ String(i + 1).padStart(2, '0') }}</div>
                <span class="news-date">{{ news.date }}</span>
                <h4>{{ news.title }}</h4>
                <p>{{ news.excerpt }}</p>
                <a class="news-read-more">Read more <v-icon icon="mdi-arrow-right" size="14" /></a>
              </div>
            </v-col>
          </v-row>
        </v-container>
      </div>

    </section>

    <!-- ── CONTACT ── -->
    <section id="contact" class="contact-section">
      <v-container class="section-container">
        <div class="section-label">
          <div class="label-line" />
          <span class="section-kicker">Get In Touch</span>
          <div class="label-line" />
        </div>
        <h2 class="section-title">We'd love to hear from you</h2>
        <p class="section-desc">Have a question or want to partner with us? Drop us a message.</p>

        <v-row class="mt-8">
          <v-col cols="12" md="4">
            <div class="contact-side">
              <div v-for="info in contactInfo" :key="info.label" class="contact-info-card">
                <div class="contact-icon-wrap" :style="`background:${info.bg}`">
                  <v-icon :icon="info.icon" size="24" :color="info.color" />
                </div>
                <div>
                  <strong>{{ info.label }}</strong>
                  <span>{{ info.value }}</span>
                </div>
              </div>

              <div class="hours-card">
                <div class="hours-title">
                  <v-icon icon="mdi-clock-outline" color="primary" size="20" class="mr-2" />
                  Office Hours
                </div>
                <div class="hours-row"><span>Monday – Friday</span><strong>9 AM – 6 PM</strong></div>
                <div class="hours-row"><span>Saturday</span><strong>10 AM – 4 PM</strong></div>
                <div class="hours-row last"><span>Sunday</span><span class="closed">Closed</span></div>
              </div>
            </div>
          </v-col>

          <v-col cols="12" md="8">
            <div class="contact-form-card">
              <h3>Send us a message</h3>
              <p class="form-sub">We'll respond within 24 hours.</p>
              <v-form ref="formRef" @submit.prevent="submitContact">
                <v-row>
                  <v-col cols="12" sm="6">
                    <v-text-field v-model="form.name" label="Full Name" variant="outlined" density="comfortable" prepend-inner-icon="mdi-account" :rules="[r => !!r || 'Required']" rounded="lg" />
                  </v-col>
                  <v-col cols="12" sm="6">
                    <v-text-field v-model="form.email" label="Email Address" type="email" variant="outlined" density="comfortable" prepend-inner-icon="mdi-email" :rules="[r => !!r || 'Required', r => /.+@.+/.test(r) || 'Invalid email']" rounded="lg" />
                  </v-col>
                  <v-col cols="12">
                    <v-select v-model="form.subject" label="Subject" :items="subjects" variant="outlined" density="comfortable" prepend-inner-icon="mdi-tag" :rules="[r => !!r || 'Required']" rounded="lg" />
                  </v-col>
                  <v-col cols="12">
                    <v-textarea v-model="form.message" label="Message" variant="outlined" rows="4" prepend-inner-icon="mdi-message-text" :rules="[r => !!r || 'Required', r => r.length >= 10 || 'Min 10 characters']" rounded="lg" />
                  </v-col>
                </v-row>
                <v-alert v-if="sent" type="success" rounded="lg" class="mb-4" closable @click:close="sent=false">
                  Thank you! We'll get back to you within 24 hours.
                </v-alert>
                <v-btn type="submit" color="primary" size="large" :loading="sending" prepend-icon="mdi-send" rounded="lg">
                  Send Message
                </v-btn>
              </v-form>
            </div>
          </v-col>
        </v-row>
      </v-container>
    </section>

  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { useCoursesStore } from '@/stores/courses';
import { useCategoriesStore } from '@/stores/categories';
import { useAuthStore } from '@/stores/auth';
import { classApi, settingsApi } from '@/api';
import CourseCard from '@/components/CourseCard.vue';

const heroVideo = ref('/videos/hero.mp4');
const heroPoster = '';

const coursesStore = useCoursesStore();
const categoriesStore = useCategoriesStore();
const auth = useAuthStore();

const activeCategory = ref('All');
const featuredClasses = ref([]);
const classesLoading = ref(false);

const stats = [
  { value: '500+', label: 'Courses', icon: 'mdi-book-open-variant' },
  { value: '10K+', label: 'Students', icon: 'mdi-account-group' },
  { value: '100+', label: 'Instructors', icon: 'mdi-account-tie' },
];

const builtInCategories = [
  { label: 'All', icon: 'mdi-apps' },
  { label: 'Web Development', icon: 'mdi-web' },
  { label: 'Data Science', icon: 'mdi-chart-bar' },
  { label: 'Design', icon: 'mdi-palette-outline' },
  { label: 'Business', icon: 'mdi-briefcase-outline' },
  { label: 'Marketing', icon: 'mdi-bullhorn-outline' },
];

const categoryTabs = computed(() => {
  if (!categoriesStore.categories.length) return builtInCategories;
  return [
    { label: 'All', icon: 'mdi-apps' },
    ...categoriesStore.categories.slice(0, 5).map(c => ({ label: c.name, icon: 'mdi-tag-outline' })),
  ];
});

const filteredCourses = computed(() => {
  if (activeCategory.value === 'All') return coursesStore.courses.slice(0, 3);
  return coursesStore.courses.filter(c => c.category_name === activeCategory.value).slice(0, 3);
});

function selectCategory(label) { activeCategory.value = label; }

const aboutStats = [
  { value: '500+', label: 'Courses' },
  { value: '10K+', label: 'Students' },
  { value: '100+', label: 'Instructors' },
  { value: '50+', label: 'Categories' },
];

const values = [
  { icon: 'mdi-lightbulb-outline', color: 'warning', title: 'Innovation', desc: 'We evolve our platform with the latest learning technologies.' },
  { icon: 'mdi-account-group-outline', color: 'primary', title: 'Community', desc: 'A supportive community of learners and instructors worldwide.' },
  { icon: 'mdi-star-outline', color: 'success', title: 'Quality', desc: 'Every course is reviewed for the highest educational standards.' },
  { icon: 'mdi-earth', color: 'info', title: 'Accessibility', desc: 'Learn from anywhere, anytime — no borders.' },
];

const team = [
  { name: 'Sarah Johnson', role: 'CEO & Co-Founder', initials: 'SJ', color: 'primary', bio: 'Former educator with 15 years of experience in online learning.' },
  { name: 'David Chen', role: 'CTO & Co-Founder', initials: 'DC', color: 'success', bio: 'Full-stack engineer passionate about building scalable EdTech solutions.' },
  { name: 'Aisha Patel', role: 'Head of Content', initials: 'AP', color: 'warning', bio: 'Curriculum designer ensuring every course meets world-class standards.' },
];

const latestNews = [
  { date: 'June 2026', title: 'New In-Person Classes Launched in Phnom Penh', excerpt: 'We have opened 12 new live class sessions covering web development and digital marketing for 2026.' },
  { date: 'May 2026', title: '10,000 Students Milestone Reached', excerpt: 'We are proud to announce that our platform has now served over 10,000 learners across Cambodia and beyond.' },
  { date: 'April 2026', title: 'Partnership with Leading Tech Companies', excerpt: 'E-Learning partners with top tech firms to offer job-ready certifications recognized by employers.' },
];

const contactInfo = [
  { label: 'Email', value: 'support@elearning.com', icon: 'mdi-email', color: 'primary', bg: '#e8f0fe' },
  { label: 'Phone', value: '+855 12 345 678', icon: 'mdi-phone', color: 'success', bg: '#e8f5e9' },
  { label: 'Address', value: 'Phnom Penh, Cambodia', icon: 'mdi-map-marker', color: 'warning', bg: '#fff8e1' },
];

const subjects = ['General Inquiry', 'Course Support', 'Technical Issue', 'Billing & Payments', 'Become an Instructor', 'Partnership', 'Other'];
const formRef = ref();
const sending = ref(false);
const sent = ref(false);
const form = ref({ name: '', email: '', subject: '', message: '' });

async function submitContact() {
  const { valid } = await formRef.value.validate();
  if (!valid) return;
  sending.value = true;
  await new Promise(r => setTimeout(r, 1000));
  sending.value = false;
  sent.value = true;
  form.value = { name: '', email: '', subject: '', message: '' };
  formRef.value.resetValidation();
}

async function loadFeaturedClasses() {
  classesLoading.value = true;
  try {
    const { data } = await classApi.list({ limit: 3 });
    featuredClasses.value = data.classes || data || [];
  } catch { featuredClasses.value = []; }
  finally { classesLoading.value = false; }
}

async function loadHeroVideo() {
  try {
    const { data } = await settingsApi.public();
    if (data.hero_video) heroVideo.value = data.hero_video;
  } catch {
    // Keep the bundled default video when public settings are unavailable.
  }
}

onMounted(() => {
  coursesStore.fetchCourses({ limit: 3 });
  categoriesStore.fetch();
  loadFeaturedClasses();
  loadHeroVideo();
});
</script>

<style scoped>
/* ── Base ── */
.home-page { background: #f6f8fb; }

/* ── Hero ── */
.hero-section { background: linear-gradient(135deg,#0b63ce,#1f7fe5 52%,#1aa7a8); color:#fff; min-height:100vh; overflow:hidden; position:relative; }
.hero-video { height:100%; left:0; object-fit:cover; position:absolute; top:0; width:100%; }
.hero-overlay { background:linear-gradient(135deg,rgba(7,35,90,.72),rgba(10,60,130,.58) 60%,rgba(10,100,120,.45)); inset:0; position:absolute; }
.hero-content { align-items:center; display:flex; min-height:100vh; padding:100px 0 120px; position:relative; z-index:1; }
.hero-container { max-width:1240px; }
.hero-chip { border:1px solid rgba(255,255,255,.22); backdrop-filter:blur(8px); }
.hero-title { font-size:clamp(2.6rem,5vw,5.2rem); font-weight:800; line-height:1.04; margin-bottom:22px; max-width:780px; text-shadow:0 2px 24px rgba(0,0,0,.35); }
.hero-copy { color:rgba(255,255,255,.9); font-size:1.18rem; line-height:1.75; margin-bottom:36px; max-width:600px; text-shadow:0 1px 8px rgba(0,0,0,.3); }
.hero-actions { display:flex; flex-wrap:wrap; gap:12px; margin-bottom:48px; }

/* Hero stat cards */
.hero-stats { display:flex; gap:16px; flex-wrap:wrap; }
.hero-stat-card {
  background:rgba(255,255,255,.12);
  backdrop-filter:blur(12px);
  border:1px solid rgba(255,255,255,.2);
  border-radius:16px;
  padding:16px 24px;
  display:flex; flex-direction:column; align-items:center; gap:2px;
  min-width:110px;
}
.hero-stat-card strong { font-size:1.5rem; font-weight:800; color:#fff; }
.hero-stat-card span { font-size:.8rem; color:rgba(255,255,255,.8); }

/* Scroll indicator */
.scroll-indicator { position:absolute; bottom:28px; left:50%; transform:translateX(-50%); z-index:2; }
.bounce { animation:bounce 2s infinite; }
@keyframes bounce { 0%,100%{transform:translateY(0)} 50%{transform:translateY(8px)} }

/* ── Section shared ── */
.section-container { max-width:1240px; padding-bottom:48px; padding-top:48px; }
.section-label { display:flex; align-items:center; gap:12px; margin-bottom:10px; }
.section-label.left { justify-content:flex-start; }
.section-label.centered { justify-content:center; }
.label-line { flex:1; height:2px; background:linear-gradient(90deg,#1976d2,transparent); max-width:60px; border-radius:2px; }
.label-line.light { background:linear-gradient(90deg,rgba(255,255,255,.6),transparent); }
.label-line.short { max-width:40px; }
.section-kicker { color:#1976d2; font-size:.78rem; font-weight:700; letter-spacing:.1em; text-transform:uppercase; white-space:nowrap; }
.section-kicker.light { color:rgba(255,255,255,.85); }
.section-title { font-size:clamp(1.8rem,3vw,2.6rem); font-weight:800; line-height:1.2; color:#1e293b; margin:0 0 10px; }
.section-title.light { color:#fff; }
.section-title.left { text-align:left; }
.section-desc { color:#64748b; font-size:1rem; margin-bottom:0; }
.section-desc.light { color:rgba(255,255,255,.8); }

/* ── Courses section ── */
.courses-section { background:#f6f8fb; }
.courses-header { display:flex; align-items:flex-end; justify-content:space-between; margin-bottom:24px; }

/* Sub section head */
.sub-section-head { display:flex; align-items:center; justify-content:space-between; margin-bottom:20px; padding:16px 20px; background:#fff; border-radius:16px; border:1px solid #e7edf6; }
.sub-head-left { display:flex; align-items:center; gap:14px; }
.sub-head-left h3 { font-size:1.1rem; font-weight:700; color:#1e293b; margin:0; }
.sub-head-left span { font-size:.82rem; color:#64748b; }
.sub-icon { width:40px; height:40px; border-radius:12px; display:flex; align-items:center; justify-content:center; flex-shrink:0; }
.sub-icon.online { background:linear-gradient(135deg,#1976d2,#42a5f5); }
.sub-icon.inperson { background:linear-gradient(135deg,#6200ea,#ab47bc); }


/* ── Category tabs ── */
.category-tabs-wrap { margin:24px 0 32px; overflow-x:auto; }
.category-tabs { display:flex; gap:10px; min-width:max-content; padding-bottom:4px; }
.cat-tab { align-items:center; background:#fff; border:1.5px solid #e2e8f0; border-radius:50px; color:#475569; cursor:pointer; display:flex; font-size:.88rem; font-weight:500; gap:4px; padding:8px 20px; transition:all .18s; white-space:nowrap; }
.cat-tab:hover { border-color:#1976d2; color:#1976d2; background:#f0f6ff; }
.cat-tab.active { background:#1976d2; border-color:#1976d2; color:#fff; box-shadow:0 4px 12px rgba(25,118,210,.3); }

/* ── About ── */
.about-section { background:#fff; }
.about-block { padding:40px 0; }
.about-copy { color:#475569; font-size:1.05rem; line-height:1.8; margin:16px 0 32px; }
.about-stats { display:grid; grid-template-columns:repeat(4,1fr); gap:16px; }
.astat { background:linear-gradient(135deg,#f0f6ff,#e8f0fe); border-radius:14px; padding:16px; text-align:center; }
.astat strong { display:block; font-size:1.8rem; font-weight:800; color:#1976d2; }
.astat span { display:block; font-size:.82rem; color:#64748b; margin-top:4px; }

/* Profile visual cards */
.profile-visual { display:grid; grid-template-columns:1fr 1fr; gap:16px; padding:24px; }
.pv-card { background:#f8faff; border:1px solid #e7edf6; border-radius:18px; padding:24px; display:flex; flex-direction:column; align-items:center; text-align:center; transition:transform .2s, box-shadow .2s; }
.pv-card:hover { transform:translateY(-4px); box-shadow:0 12px 40px rgba(25,118,210,.1); }
.pv-card strong { display:block; font-size:.95rem; font-weight:700; color:#1e293b; margin-bottom:4px; }
.pv-card span { font-size:.82rem; color:#64748b; }
.pv-card-3 { grid-column:1/-1; }

/* Mission */
.mission-block { background:#f6f8fb; padding:0; }
.mission-card { border-radius:20px; padding:36px; height:100%; position:relative; overflow:hidden; background:#fff; border:1px solid #e7edf6; transition:transform .2s, box-shadow .2s; }
.mission-card:hover { transform:translateY(-4px); box-shadow:0 16px 48px rgba(25,118,210,.12); }
.mission-icon { width:60px; height:60px; border-radius:16px; background:linear-gradient(135deg,#1976d2,#42a5f5); display:flex; align-items:center; justify-content:center; margin-bottom:20px; }
.mission-icon.green { background:linear-gradient(135deg,#2e7d32,#66bb6a); }
.mission-card h3 { font-size:1.3rem; font-weight:700; color:#1e293b; margin-bottom:12px; }
.mission-card p { color:#475569; line-height:1.75; margin:0; }
.mission-accent { position:absolute; bottom:0; left:0; right:0; height:4px; }

/* Values */
.values-block { background:#fff; padding:0; }
.value-card { background:#f8faff; border:1px solid #e7edf6; border-radius:20px; padding:32px 24px; height:100%; position:relative; overflow:hidden; text-align:center; transition:transform .2s, box-shadow .2s; }
.value-card:hover { transform:translateY(-6px); box-shadow:0 20px 60px rgba(25,118,210,.12); }
.value-number { position:absolute; top:16px; right:20px; font-size:2.5rem; font-weight:900; color:#e2e8f0; line-height:1; }
.value-card h4 { font-size:1.05rem; font-weight:700; color:#1e293b; margin:12px 0 8px; }
.value-card p { font-size:.88rem; color:#64748b; line-height:1.65; margin:0; }

/* Team */
.team-block { background:#f6f8fb; padding:0; }
.team-card { background:#fff; border:1px solid #e7edf6; border-radius:20px; padding:36px 24px; text-align:center; height:100%; display:flex; flex-direction:column; align-items:center; transition:transform .2s, box-shadow .2s; }
.team-card:hover { transform:translateY(-6px); box-shadow:0 20px 60px rgba(25,118,210,.12); }
.team-avatar-wrap { position:relative; margin-bottom:20px; }
.team-badge { position:absolute; bottom:0; right:0; background:#fff; border-radius:50%; }
.team-card h4 { font-size:1.1rem; font-weight:700; color:#1e293b; margin-bottom:4px; }
.team-role { display:block; font-size:.85rem; color:#1976d2; font-weight:600; margin-bottom:10px; }
.team-card p { font-size:.88rem; color:#64748b; line-height:1.65; margin:0 0 16px; flex:1; }
.team-socials { display:flex; gap:8px; }

/* News */
.news-block { background:#fff; padding:0; }
.news-card { background:#f8faff; border:1px solid #e7edf6; border-radius:20px; padding:32px; height:100%; position:relative; overflow:hidden; transition:transform .2s, box-shadow .2s; }
.news-card:hover { transform:translateY(-6px); box-shadow:0 20px 60px rgba(25,118,210,.12); border-color:#1976d2; }
.news-card.featured { background:linear-gradient(135deg,#1976d2,#1565c0); border-color:transparent; }
.news-card.featured .news-date { color:rgba(255,255,255,.7); }
.news-card.featured h4 { color:#fff; }
.news-card.featured p { color:rgba(255,255,255,.8); }
.news-card.featured .news-number { color:rgba(255,255,255,.08); }
.news-card.featured .news-read-more { color:#90caf9; }
.news-number { position:absolute; top:12px; right:20px; font-size:3rem; font-weight:900; color:#e2e8f0; line-height:1; }
.news-date { display:inline-block; font-size:.75rem; font-weight:700; color:#1976d2; letter-spacing:.08em; text-transform:uppercase; margin-bottom:12px; }
.news-card h4 { font-size:1rem; font-weight:700; color:#1e293b; margin-bottom:10px; line-height:1.4; }
.news-card p { font-size:.88rem; color:#64748b; line-height:1.65; margin:0 0 16px; }
.news-read-more { color:#1976d2; font-size:.85rem; font-weight:600; cursor:pointer; display:flex; align-items:center; gap:4px; }

/* ── Contact ── */
.contact-section { background:linear-gradient(135deg,#f0f6ff,#f6f8fb); padding:56px 0; }
.contact-section .section-title, .contact-section .section-desc { text-align:center; }
.contact-side { display:flex; flex-direction:column; gap:16px; }
.contact-info-card { display:flex; align-items:center; gap:16px; background:#fff; border:1px solid #e7edf6; border-radius:16px; padding:18px 20px; transition:box-shadow .2s; }
.contact-info-card:hover { box-shadow:0 8px 32px rgba(25,118,210,.1); }
.contact-icon-wrap { width:48px; height:48px; border-radius:14px; display:flex; align-items:center; justify-content:center; flex-shrink:0; }
.contact-info-card strong { display:block; font-size:.9rem; font-weight:700; color:#1e293b; }
.contact-info-card span { display:block; font-size:.85rem; color:#64748b; margin-top:2px; }
.hours-card { background:#fff; border:1px solid #e7edf6; border-radius:16px; padding:20px 24px; }
.hours-title { display:flex; align-items:center; font-weight:700; color:#1e293b; margin-bottom:14px; font-size:.95rem; }
.hours-row { display:flex; justify-content:space-between; font-size:.88rem; padding:8px 0; color:#475569; border-bottom:1px solid #f1f5f9; }
.hours-row.last { border-bottom:none; }
.closed { color:#ef5350; font-weight:600; }
.contact-form-card { background:#fff; border:1px solid #e7edf6; border-radius:24px; padding:40px; box-shadow:0 8px 40px rgba(25,118,210,.08); }
.contact-form-card h3 { font-size:1.4rem; font-weight:800; color:#1e293b; margin-bottom:4px; }
.form-sub { color:#64748b; font-size:.9rem; margin-bottom:24px; }

/* ── Responsive ── */
@media (max-width:959px) {
  .hero-title { font-size:2.4rem; }
  .hero-stats { gap:10px; }
  .about-stats { grid-template-columns:repeat(2,1fr); }
  .profile-visual { grid-template-columns:1fr; }
  .pv-card-3 { grid-column:auto; }
  .section-label { justify-content:flex-start; }
}
</style>
