<template>
  <div class="classes-page">

    <!-- ── Hero ── -->
    <div class="classes-hero">
      <div class="hero-bg-pattern" />
      <v-container class="hero-content" style="max-width:1280px">
        <v-row align="center">
          <v-col cols="12" md="7">
            <div class="hero-kicker">
              <v-icon icon="mdi-map-marker" size="14" class="mr-1" />
              In-Person Classes
            </div>
            <h1 class="hero-title">Learn with Real Instructors,<br />in a Real Classroom</h1>
            <p class="hero-sub">Join hands-on sessions, connect with peers, and get direct feedback from expert instructors. Choose a time slot that fits your schedule.</p>

            <!-- Hero search -->
            <div class="hero-search">
              <v-icon icon="mdi-magnify" color="grey" class="ml-4" size="22" />
              <input v-model="search" placeholder="Search for a class..." class="hero-search-input" @input="onFilter" />
              <v-btn color="deep-purple" rounded="lg" class="mr-1" @click="onFilter">Search</v-btn>
            </div>
          </v-col>

          <v-col cols="12" md="5" class="d-none d-md-flex justify-center">
            <div class="hero-visual">
              <div class="hv-card hv-card-1">
                <v-icon icon="mdi-account-group" color="deep-purple" size="28" class="mb-2" />
                <strong>Small Groups</strong>
                <span>Max 20 students per session</span>
              </div>
              <div class="hv-card hv-card-2">
                <v-icon icon="mdi-certificate-outline" color="success" size="28" class="mb-2" />
                <strong>Certified</strong>
                <span>Get your certificate on completion</span>
              </div>
              <div class="hv-card hv-card-3">
                <v-icon icon="mdi-clock-fast" color="warning" size="28" class="mb-2" />
                <strong>Flexible Slots</strong>
                <span>Pick a time that works for you</span>
              </div>
            </div>
          </v-col>
        </v-row>
      </v-container>
    </div>

    <!-- ── Stats bar ── -->
    <div class="stats-bar">
      <div v-for="s in heroStats" :key="s.label" class="stat-item">
        <v-icon :icon="s.icon" :color="s.color" size="20" class="mr-2" />
        <strong>{{ s.value }}</strong>
        <span>{{ s.label }}</span>
      </div>
    </div>

    <!-- ── Body ── -->
    <v-container style="max-width:1280px" class="classes-body">
      <v-row>

        <!-- Sidebar filters -->
        <v-col cols="12" md="3">
          <div class="filter-panel">
            <div class="filter-header">
              <v-icon icon="mdi-tune-variant" color="deep-purple" size="18" class="mr-2" />
              Filters
              <v-btn v-if="hasFilters" variant="text" color="error" size="x-small" class="ml-auto" @click="clearFilters">Clear</v-btn>
            </div>

            <div class="filter-group">
              <div class="filter-group-title">Category</div>
              <div v-for="cat in allCategories" :key="cat.value ?? 'all'"
                class="filter-opt" :class="{ active: selectedCategory === cat.value }"
                @click="selectedCategory = cat.value; onFilter()">
                {{ cat.title }}
                <v-icon v-if="selectedCategory === cat.value" icon="mdi-check" size="15" color="deep-purple" />
              </div>
            </div>

            <div class="filter-group">
              <div class="filter-group-title">Level</div>
              <div v-for="lvl in levelItems" :key="lvl.value ?? 'all'"
                class="filter-opt" :class="{ active: selectedLevel === lvl.value }"
                @click="selectedLevel = lvl.value; onFilter()">
                <div class="d-flex align-center gap-2">
                  <div class="lvl-dot" :class="lvl.value" />
                  {{ lvl.title }}
                </div>
                <v-icon v-if="selectedLevel === lvl.value" icon="mdi-check" size="15" color="deep-purple" />
              </div>
            </div>

            <div class="filter-group">
              <div class="filter-group-title">Price</div>
              <div v-for="p in priceItems" :key="p.value ?? 'all'"
                class="filter-opt" :class="{ active: selectedPrice === p.value }"
                @click="selectedPrice = p.value; onFilter()">
                {{ p.title }}
                <v-icon v-if="selectedPrice === p.value" icon="mdi-check" size="15" color="deep-purple" />
              </div>
            </div>
          </div>
        </v-col>

        <!-- Class grid -->
        <v-col cols="12" md="9">

          <!-- Results header -->
          <div class="results-bar">
            <div class="results-info">
              <strong>{{ total }}</strong> classes available
              <div v-if="hasFilters" class="active-chips">
                <v-chip v-if="selectedCategory" size="small" closable color="deep-purple" variant="tonal" @click:close="selectedCategory=null;onFilter()">
                  {{ allCategories.find(c=>c.value===selectedCategory)?.title }}
                </v-chip>
                <v-chip v-if="selectedLevel" size="small" closable color="success" variant="tonal" class="text-capitalize" @click:close="selectedLevel=null;onFilter()">{{ selectedLevel }}</v-chip>
                <v-chip v-if="selectedPrice" size="small" closable color="warning" variant="tonal" @click:close="selectedPrice=null;onFilter()">
                  {{ priceItems.find(p=>p.value===selectedPrice)?.title }}
                </v-chip>
              </div>
            </div>
            <v-select v-model="sortBy" :items="sortOptions" variant="outlined" density="compact" hide-details style="max-width:180px" @update:model-value="onFilter" />
          </div>

          <!-- Skeleton -->
          <v-row v-if="loading">
            <v-col v-for="i in 6" :key="i" cols="12" sm="6" md="4">
              <v-skeleton-loader type="image, article, actions" rounded="lg" />
            </v-col>
          </v-row>

          <!-- Empty -->
          <div v-else-if="!displayedClasses.length" class="empty-state">
            <v-icon icon="mdi-school-outline" size="72" color="grey-lighten-2" />
            <h3>No classes found</h3>
            <p>Try adjusting your filters or search term</p>
            <v-btn color="deep-purple" variant="outlined" rounded="lg" @click="clearFilters">Clear Filters</v-btn>
          </div>

          <!-- Grid -->
          <v-row v-else>
            <v-col v-for="cls in displayedClasses" :key="cls.id" cols="12" sm="6" md="4">
              <router-link :to="`/classes/${cls.id}`" class="class-card">
                <!-- Image -->
                <div class="class-thumb">
                  <img :src="cls.thumbnail || 'https://picsum.photos/seed/class' + cls.id + '/400/220'" :alt="cls.title" class="class-img" />
                  <div class="class-img-overlay" />
                  <div class="class-badges">
                    <span class="cbadge level" :class="cls.level">{{ cls.level }}</span>
                    <span class="cbadge live"><v-icon icon="mdi-map-marker" size="11" class="mr-1" />In-Person</span>
                  </div>
                  <span class="class-price-pill">{{ cls.price > 0 ? '$' + Number(cls.price).toFixed(2) : 'Free' }}</span>
                </div>

                <!-- Body -->
                <div class="class-body">
                  <div class="class-cat">{{ cls.category_name || 'General' }}</div>
                  <h3 class="class-title">{{ cls.title }}</h3>
                  <div class="class-meta-grid">
                    <div class="class-meta-item">
                      <v-icon icon="mdi-account-circle-outline" size="15" color="grey" />
                      <span>{{ cls.instructor_name }}</span>
                    </div>
                    <div class="class-meta-item">
                      <v-icon icon="mdi-map-marker-outline" size="15" color="grey" />
                      <span>{{ cls.location || 'TBD' }}</span>
                    </div>
                    <div class="class-meta-item">
                      <v-icon icon="mdi-account-group-outline" size="15" color="grey" />
                      <span>Max {{ cls.max_students }} students</span>
                    </div>
                    <div class="class-meta-item" v-if="cls.slots?.length">
                      <v-icon icon="mdi-calendar-clock" size="15" color="deep-purple" />
                      <span class="text-deep-purple font-weight-medium">{{ cls.slots.length }} slot{{ cls.slots.length > 1 ? 's' : '' }} available</span>
                    </div>
                  </div>
                  <div class="class-footer">
                    <div class="class-price-label">{{ cls.price > 0 ? '$' + Number(cls.price).toFixed(2) : 'Free' }}</div>
                    <div class="class-enroll-btn">Register Now →</div>
                  </div>
                </div>
              </router-link>
            </v-col>
          </v-row>

          <div class="d-flex justify-center mt-8" v-if="totalPages > 1">
            <v-pagination v-model="page" :length="totalPages" rounded="lg" @update:model-value="load" />
          </div>
        </v-col>
      </v-row>
    </v-container>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { classApi } from '@/api';
import { useCategoriesStore } from '@/stores/categories';

const cats = useCategoriesStore();
const classes = ref([]);
const total = ref(0);
const loading = ref(true);
const page = ref(1);
const limit = 9;
const search = ref('');
const selectedCategory = ref(null);
const selectedLevel = ref(null);
const selectedPrice = ref(null);
const sortBy = ref('newest');

const sortOptions = [
  { title: 'Newest First', value: 'newest' },
  { title: 'Price: Low to High', value: 'price_asc' },
  { title: 'Price: High to Low', value: 'price_desc' },
];

const levelItems = [
  { title: 'All Levels', value: null },
  { title: 'Beginner', value: 'beginner' },
  { title: 'Intermediate', value: 'intermediate' },
  { title: 'Advanced', value: 'advanced' },
];

const priceItems = [
  { title: 'All Prices', value: null },
  { title: 'Free', value: 'free' },
  { title: 'Paid', value: 'paid' },
];

const heroStats = [
  { icon: 'mdi-school', color: 'deep-purple', value: total, label: 'Classes Available' },
  { icon: 'mdi-account-group', color: 'primary', value: '20+', label: 'Max per Session' },
  { icon: 'mdi-certificate-outline', color: 'success', value: '100%', label: 'Certified' },
  { icon: 'mdi-star', color: 'amber', value: '4.8★', label: 'Avg Rating' },
];

const allCategories = computed(() => [
  { title: 'All Categories', value: null },
  ...cats.categories.map(c => ({ title: c.name, value: c.id })),
]);

const hasFilters = computed(() => selectedCategory.value || selectedLevel.value || selectedPrice.value);
const totalPages = computed(() => Math.ceil(total.value / limit));

const displayedClasses = computed(() => {
  let list = [...classes.value];
  if (selectedPrice.value === 'free') list = list.filter(c => !c.price || c.price == 0);
  if (selectedPrice.value === 'paid') list = list.filter(c => c.price > 0);
  if (sortBy.value === 'price_asc') list.sort((a, b) => a.price - b.price);
  if (sortBy.value === 'price_desc') list.sort((a, b) => b.price - a.price);
  return list;
});

function buildParams() {
  return {
    page: page.value, limit,
    ...(search.value && { search: search.value }),
    ...(selectedCategory.value && { category_id: selectedCategory.value }),
    ...(selectedLevel.value && { level: selectedLevel.value }),
  };
}

function onFilter() { page.value = 1; load(); }

function clearFilters() {
  search.value = ''; selectedCategory.value = null;
  selectedLevel.value = null; selectedPrice.value = null;
  sortBy.value = 'newest'; page.value = 1; load();
}

async function load() {
  loading.value = true;
  try {
    const { data } = await classApi.list(buildParams());
    classes.value = data.classes;
    total.value = data.total;
  } finally { loading.value = false; }
}

onMounted(() => { cats.fetch(); load(); });
</script>

<style scoped>
.classes-page { background: #f6f8fb; min-height: 100vh; }

/* ── Hero ── */
.classes-hero {
  position: relative;
  background: linear-gradient(135deg, #4527a0 0%, #6a1b9a 50%, #1565c0 100%);
  padding: 100px 0 60px;
  overflow: hidden;
}
.hero-bg-pattern {
  position: absolute; inset: 0;
  background: url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none'%3E%3Cg fill='%23ffffff' fill-opacity='0.05'%3E%3Ccircle cx='30' cy='30' r='3'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E");
}
.hero-content { position: relative; z-index: 1; }
.hero-kicker { display: inline-flex; align-items: center; background: rgba(255,255,255,.15); color: #fff; font-size: .75rem; font-weight: 700; letter-spacing: .1em; text-transform: uppercase; padding: 5px 14px; border-radius: 50px; margin-bottom: 16px; border: 1px solid rgba(255,255,255,.2); }
.hero-title { font-size: clamp(1.8rem, 3.5vw, 2.8rem); font-weight: 800; color: #fff; line-height: 1.2; margin-bottom: 14px; }
.hero-sub { color: rgba(255,255,255,.82); font-size: 1rem; line-height: 1.7; margin-bottom: 28px; max-width: 560px; }
.hero-search { background: #fff; border-radius: 14px; display: flex; align-items: center; max-width: 560px; box-shadow: 0 8px 40px rgba(0,0,0,.25); gap: 8px; }
.hero-search-input { flex: 1; border: none; outline: none; font-size: .95rem; padding: 13px 8px; background: transparent; color: #1e293b; }
.hero-search-input::placeholder { color: #94a3b8; }

/* Hero visual cards */
.hero-visual { position: relative; width: 340px; height: 260px; }
.hv-card { position: absolute; background: rgba(255,255,255,.12); backdrop-filter: blur(12px); border: 1px solid rgba(255,255,255,.2); border-radius: 16px; padding: 18px 20px; color: #fff; display: flex; flex-direction: column; }
.hv-card strong { font-size: .95rem; font-weight: 700; margin-bottom: 4px; }
.hv-card span { font-size: .78rem; opacity: .8; }
.hv-card-1 { top: 0; left: 0; width: 200px; }
.hv-card-2 { top: 10px; right: 0; width: 180px; }
.hv-card-3 { bottom: 0; left: 40px; width: 210px; }

/* ── Stats bar ── */
.stats-bar { background: #fff; border-bottom: 1px solid #e7edf6; display: flex; align-items: center; justify-content: center; gap: 0; flex-wrap: wrap; }
.stat-item { display: flex; align-items: center; gap: 8px; padding: 16px 32px; border-right: 1px solid #f1f5f9; }
.stat-item:last-child { border-right: none; }
.stat-item strong { font-size: 1rem; font-weight: 800; color: #1e293b; }
.stat-item span { font-size: .82rem; color: #64748b; }

/* ── Body ── */
.classes-body { padding-top: 40px; padding-bottom: 60px; }

/* ── Filter panel ── */
.filter-panel { background: #fff; border-radius: 16px; border: 1px solid #e7edf6; overflow: hidden; position: sticky; top: 84px; }
.filter-header { display: flex; align-items: center; padding: 16px 18px; font-size: .88rem; font-weight: 700; color: #1e293b; border-bottom: 1px solid #f1f5f9; }
.filter-group { padding: 14px 18px; border-bottom: 1px solid #f1f5f9; }
.filter-group:last-child { border-bottom: none; }
.filter-group-title { font-size: .72rem; font-weight: 700; color: #94a3b8; text-transform: uppercase; letter-spacing: .08em; margin-bottom: 8px; }
.filter-opt { display: flex; align-items: center; justify-content: space-between; padding: 7px 10px; border-radius: 10px; cursor: pointer; font-size: .88rem; color: #475569; transition: background .15s; }
.filter-opt:hover { background: #f5f0ff; color: #6a1b9a; }
.filter-opt.active { background: #ede7f6; color: #6a1b9a; font-weight: 600; }
.lvl-dot { width: 10px; height: 10px; border-radius: 50%; margin-right: 6px; }
.lvl-dot.beginner { background: #22c55e; }
.lvl-dot.intermediate { background: #f59e0b; }
.lvl-dot.advanced { background: #ef4444; }

/* ── Results bar ── */
.results-bar { display: flex; align-items: flex-start; justify-content: space-between; gap: 12px; margin-bottom: 20px; flex-wrap: wrap; }
.results-info { font-size: .95rem; color: #475569; display: flex; flex-direction: column; gap: 8px; }
.results-info strong { color: #1e293b; }
.active-chips { display: flex; flex-wrap: wrap; gap: 6px; }

/* ── Class card ── */
.class-card { display: flex; flex-direction: column; background: #fff; border-radius: 20px; border: 1px solid #e7edf6; overflow: hidden; text-decoration: none; transition: transform .22s, box-shadow .22s; height: 100%; }
.class-card:hover { transform: translateY(-6px); box-shadow: 0 20px 60px rgba(106,27,154,.15); border-color: #d1b3e8; }

.class-thumb { position: relative; height: 185px; overflow: hidden; }
.class-img { width: 100%; height: 100%; object-fit: cover; transition: transform .4s; }
.class-card:hover .class-img { transform: scale(1.06); }
.class-img-overlay { position: absolute; inset: 0; background: linear-gradient(to bottom, transparent 40%, rgba(0,0,0,.45)); }

.class-badges { position: absolute; top: 10px; left: 10px; display: flex; gap: 6px; }
.cbadge { display: inline-flex; align-items: center; font-size: .7rem; font-weight: 700; padding: 3px 10px; border-radius: 50px; backdrop-filter: blur(6px); }
.cbadge.level.beginner    { background: rgba(34,197,94,.85);  color: #fff; }
.cbadge.level.intermediate{ background: rgba(245,158,11,.85); color: #fff; }
.cbadge.level.advanced    { background: rgba(239,68,68,.85);  color: #fff; }
.cbadge.live { background: rgba(255,255,255,.9); color: #4a4a4a; }

.class-price-pill { position: absolute; bottom: 10px; right: 10px; background: #fff; color: #6a1b9a; font-weight: 800; font-size: .88rem; padding: 3px 12px; border-radius: 50px; box-shadow: 0 2px 8px rgba(0,0,0,.2); }

.class-body { padding: 16px 18px 18px; display: flex; flex-direction: column; flex: 1; }
.class-cat { font-size: .72rem; font-weight: 700; color: #6a1b9a; text-transform: uppercase; letter-spacing: .07em; margin-bottom: 6px; }
.class-title { font-size: .97rem; font-weight: 700; color: #1e293b; line-height: 1.4; margin: 0 0 12px; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }

.class-meta-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; margin-bottom: 14px; flex: 1; }
.class-meta-item { display: flex; align-items: center; gap: 5px; font-size: .8rem; color: #64748b; }

.class-footer { display: flex; align-items: center; justify-content: space-between; border-top: 1px solid #f1f5f9; padding-top: 12px; }
.class-price-label { font-size: 1.15rem; font-weight: 800; color: #6a1b9a; }
.class-enroll-btn { font-size: .82rem; font-weight: 700; color: #fff; background: linear-gradient(135deg, #6a1b9a, #4527a0); padding: 6px 14px; border-radius: 8px; transition: opacity .15s; }
.class-card:hover .class-enroll-btn { opacity: .88; }

/* Empty state */
.empty-state { display: flex; flex-direction: column; align-items: center; padding: 80px 20px; gap: 12px; text-align: center; }
.empty-state h3 { font-size: 1.2rem; font-weight: 700; color: #475569; margin: 0; }
.empty-state p { font-size: .9rem; color: #94a3b8; margin: 0; }

.gap-2 { gap: 8px; }
</style>
