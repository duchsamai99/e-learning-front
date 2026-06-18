<template>
  <div class="courses-page">

    <!-- ── Hero Banner ── -->
    <div class="courses-hero">
      <div class="courses-hero-overlay" />
      <v-container class="courses-hero-content">
        <span class="hero-kicker">Explore & Learn</span>
        <h1 class="courses-hero-title">Find Your Perfect Course</h1>
        <p class="courses-hero-sub">Browse {{ courses.total }}+ expert-led courses across design, development, business and more.</p>

        <!-- Search bar -->
        <div class="hero-search">
          <v-icon icon="mdi-magnify" color="grey" class="ml-4" />
          <input
            v-model="search"
            placeholder="What do you want to learn today?"
            class="hero-search-input"
            @input="onFilter"
          />
          <v-btn color="primary" rounded="lg" class="mr-1" @click="onFilter">Search</v-btn>
        </div>
      </v-container>
    </div>

    <!-- ── Body ── -->
    <v-container class="courses-body">
      <v-row>

        <!-- ── Sidebar filters ── -->
        <v-col cols="12" md="3">
          <div class="filter-panel">
            <div class="filter-panel-header">
              <v-icon icon="mdi-tune-variant" color="primary" size="20" class="mr-2" />
              Filters
              <v-btn v-if="hasFilters" variant="text" color="error" size="x-small" class="ml-auto" @click="clearFilters">
                Clear all
              </v-btn>
            </div>

            <!-- Category -->
            <div class="filter-group">
              <div class="filter-group-title">Category</div>
              <div
                v-for="cat in allCategoryItems"
                :key="cat.value ?? 'all'"
                class="filter-option"
                :class="{ active: selectedCategory === cat.value }"
                @click="selectedCategory = cat.value; onFilter()"
              >
                <span>{{ cat.title }}</span>
                <v-icon v-if="selectedCategory === cat.value" icon="mdi-check" size="16" color="primary" />
              </div>
            </div>

            <!-- Level -->
            <div class="filter-group">
              <div class="filter-group-title">Level</div>
              <div
                v-for="lvl in levelItems"
                :key="lvl.value ?? 'all'"
                class="filter-option"
                :class="{ active: selectedLevel === lvl.value }"
                @click="selectedLevel = lvl.value; onFilter()"
              >
                <div class="d-flex align-center gap-2">
                  <div class="level-dot" :class="lvl.value" />
                  {{ lvl.title }}
                </div>
                <v-icon v-if="selectedLevel === lvl.value" icon="mdi-check" size="16" color="primary" />
              </div>
            </div>

            <!-- Price -->
            <div class="filter-group">
              <div class="filter-group-title">Price</div>
              <div
                v-for="p in priceItems"
                :key="p.value ?? 'all'"
                class="filter-option"
                :class="{ active: selectedPrice === p.value }"
                @click="selectedPrice = p.value; onFilter()"
              >
                <span>{{ p.title }}</span>
                <v-icon v-if="selectedPrice === p.value" icon="mdi-check" size="16" color="primary" />
              </div>
            </div>
          </div>
        </v-col>

        <!-- ── Course grid ── -->
        <v-col cols="12" md="9">

          <!-- Results header -->
          <div class="results-header">
            <div class="results-count">
              <span v-if="courses.loading">Loading...</span>
              <span v-else><strong>{{ courses.total }}</strong> courses found</span>
              <div v-if="hasFilters" class="active-filters">
                <v-chip v-if="selectedCategory" size="small" closable color="primary" variant="tonal" @click:close="selectedCategory=null;onFilter()">
                  {{ allCategoryItems.find(c=>c.value===selectedCategory)?.title }}
                </v-chip>
                <v-chip v-if="selectedLevel" size="small" closable color="success" variant="tonal" class="text-capitalize" @click:close="selectedLevel=null;onFilter()">
                  {{ selectedLevel }}
                </v-chip>
                <v-chip v-if="selectedPrice" size="small" closable color="warning" variant="tonal" @click:close="selectedPrice=null;onFilter()">
                  {{ priceItems.find(p=>p.value===selectedPrice)?.title }}
                </v-chip>
              </div>
            </div>
            <v-select
              v-model="sortBy"
              :items="sortOptions"
              variant="outlined"
              density="compact"
              hide-details
              style="max-width:180px"
              @update:model-value="onFilter"
            />
          </div>

          <!-- Skeleton -->
          <v-row v-if="courses.loading">
            <v-col v-for="i in 6" :key="i" cols="12" sm="6" md="4">
              <v-skeleton-loader type="image, article, actions" rounded="lg" />
            </v-col>
          </v-row>

          <!-- Empty -->
          <div v-else-if="!courses.courses.length" class="empty-state">
            <v-icon icon="mdi-book-search-outline" size="72" color="grey-lighten-2" />
            <h3>No courses found</h3>
            <p>Try adjusting your filters or search term</p>
            <v-btn color="primary" variant="outlined" rounded="lg" @click="clearFilters">Clear Filters</v-btn>
          </div>

          <!-- Grid -->
          <v-row v-else>
            <v-col v-for="course in filteredCourses" :key="course.id" cols="12" sm="6" md="4">
              <CourseCard :course="course" />
            </v-col>
          </v-row>

          <!-- Pagination -->
          <div v-if="totalPages > 1" class="d-flex justify-center mt-8">
            <v-pagination v-model="page" :length="totalPages" rounded="lg" @update:model-value="loadPage" />
          </div>

        </v-col>
      </v-row>
    </v-container>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { useCoursesStore } from '@/stores/courses';
import { useCategoriesStore } from '@/stores/categories';
import CourseCard from '@/components/CourseCard.vue';

const courses = useCoursesStore();
const categoriesStore = useCategoriesStore();

const search = ref('');
const selectedCategory = ref(null);
const selectedLevel = ref(null);
const selectedPrice = ref(null);
const sortBy = ref('newest');
const page = ref(1);
const limit = 9;

const sortOptions = [
  { title: 'Newest First', value: 'newest' },
  { title: 'Most Popular', value: 'popular' },
  { title: 'Price: Low to High', value: 'price_asc' },
  { title: 'Price: High to Low', value: 'price_desc' },
  { title: 'Top Rated', value: 'rating' },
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

const allCategoryItems = computed(() => [
  { title: 'All Categories', value: null },
  ...categoriesStore.categories.map(c => ({ title: c.name, value: c.id })),
]);

const hasFilters = computed(() => selectedCategory.value || selectedLevel.value || selectedPrice.value || search.value);
const totalPages = computed(() => Math.ceil(courses.total / limit));

const filteredCourses = computed(() => {
  let list = [...courses.courses];
  if (selectedPrice.value === 'free') list = list.filter(c => !c.price || c.price == 0);
  if (selectedPrice.value === 'paid') list = list.filter(c => c.price > 0);
  if (sortBy.value === 'popular') list.sort((a, b) => b.enrollment_count - a.enrollment_count);
  if (sortBy.value === 'price_asc') list.sort((a, b) => a.price - b.price);
  if (sortBy.value === 'price_desc') list.sort((a, b) => b.price - a.price);
  if (sortBy.value === 'rating') list.sort((a, b) => b.avg_rating - a.avg_rating);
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

let debounce;
function onFilter() {
  clearTimeout(debounce);
  debounce = setTimeout(() => { page.value = 1; courses.fetchCourses(buildParams()); }, 300);
}

function loadPage(p) { page.value = p; courses.fetchCourses(buildParams()); }

function clearFilters() {
  search.value = ''; selectedCategory.value = null;
  selectedLevel.value = null; selectedPrice.value = null;
  sortBy.value = 'newest'; page.value = 1;
  courses.fetchCourses(buildParams());
}

onMounted(() => { categoriesStore.fetch(); courses.fetchCourses(buildParams()); });
</script>

<style scoped>
.courses-page { background: #f6f8fb; min-height: 100vh; }

/* ── Hero ── */
.courses-hero {
  position: relative;
  background: linear-gradient(135deg, #0b63ce 0%, #1976d2 50%, #1aa7a8 100%);
  padding: 100px 0 60px;
  overflow: hidden;
}
.courses-hero::before {
  content: '';
  position: absolute; inset: 0;
  background: url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.05'%3E%3Ccircle cx='30' cy='30' r='4'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E");
}
.courses-hero-overlay { position: absolute; inset: 0; background: rgba(0,0,0,.08); }
.courses-hero-content { position: relative; z-index: 1; text-align: center; }
.hero-kicker { display: inline-block; background: rgba(255,255,255,.15); color: #fff; font-size: .78rem; font-weight: 700; letter-spacing: .1em; text-transform: uppercase; padding: 5px 16px; border-radius: 50px; margin-bottom: 16px; border: 1px solid rgba(255,255,255,.2); }
.courses-hero-title { font-size: clamp(2rem, 4vw, 3rem); font-weight: 800; color: #fff; margin-bottom: 12px; }
.courses-hero-sub { color: rgba(255,255,255,.85); font-size: 1.05rem; margin-bottom: 32px; }

/* Hero search */
.hero-search { background: #fff; border-radius: 14px; display: flex; align-items: center; max-width: 680px; margin: 0 auto; box-shadow: 0 8px 40px rgba(0,0,0,.2); gap: 8px; }
.hero-search-input { flex: 1; border: none; outline: none; font-size: 1rem; padding: 14px 8px; background: transparent; color: #1e293b; }
.hero-search-input::placeholder { color: #94a3b8; }

/* ── Body ── */
.courses-body { max-width: 1280px; padding-top: 40px; padding-bottom: 60px; }

/* ── Filter panel ── */
.filter-panel { background: #fff; border-radius: 16px; border: 1px solid #e7edf6; overflow: hidden; position: sticky; top: 84px; }
.filter-panel-header { display: flex; align-items: center; padding: 16px 20px; font-size: .88rem; font-weight: 700; color: #1e293b; border-bottom: 1px solid #f1f5f9; }
.filter-group { padding: 16px 20px; border-bottom: 1px solid #f1f5f9; }
.filter-group:last-child { border-bottom: none; }
.filter-group-title { font-size: .75rem; font-weight: 700; color: #94a3b8; text-transform: uppercase; letter-spacing: .08em; margin-bottom: 10px; }
.filter-option { display: flex; align-items: center; justify-content: space-between; padding: 8px 10px; border-radius: 10px; cursor: pointer; font-size: .9rem; color: #475569; transition: background .15s; }
.filter-option:hover { background: #f8faff; color: #1976d2; }
.filter-option.active { background: #eff6ff; color: #1976d2; font-weight: 600; }
.level-dot { width: 10px; height: 10px; border-radius: 50%; margin-right: 8px; }
.level-dot.beginner { background: #22c55e; }
.level-dot.intermediate { background: #f59e0b; }
.level-dot.advanced { background: #ef4444; }

/* ── Results header ── */
.results-header { display: flex; align-items: flex-start; justify-content: space-between; gap: 12px; margin-bottom: 20px; flex-wrap: wrap; }
.results-count { font-size: .95rem; color: #475569; display: flex; flex-direction: column; gap: 8px; }
.results-count strong { color: #1e293b; }
.active-filters { display: flex; flex-wrap: wrap; gap: 6px; }

/* ── Empty state ── */
.empty-state { display: flex; flex-direction: column; align-items: center; padding: 80px 20px; gap: 12px; text-align: center; }
.empty-state h3 { font-size: 1.2rem; font-weight: 700; color: #475569; margin: 0; }
.empty-state p { font-size: .9rem; color: #94a3b8; margin: 0; }

.gap-2 { gap: 8px; }
</style>
