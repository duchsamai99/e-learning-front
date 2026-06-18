<template>
  <router-link :to="`/courses/${course.id}`" class="course-card">
    <!-- Thumbnail -->
    <div class="card-thumb">
      <img
        :src="course.thumbnail || 'https://picsum.photos/seed/' + course.id + '/400/220'"
        :alt="course.title"
        class="card-img"
      />
      <div class="card-img-overlay" />

      <!-- Level badge -->
      <span class="card-level-badge" :class="course.level">
        {{ course.level }}
      </span>

      <!-- Price tag -->
      <span class="card-price-tag">
        {{ course.price > 0 ? '$' + Number(course.price).toFixed(2) : 'Free' }}
      </span>
    </div>

    <!-- Body -->
    <div class="card-body">
      <div class="card-category">{{ course.category_name || 'Uncategorized' }}</div>
      <h3 class="card-title">{{ course.title }}</h3>

      <div class="card-instructor">
        <v-icon icon="mdi-account-circle-outline" size="15" class="mr-1" />
        {{ course.instructor_name }}
      </div>

      <div class="card-footer">
        <div class="card-rating">
          <v-rating
            :model-value="course.avg_rating"
            density="compact"
            size="14"
            readonly
            color="amber-darken-1"
            half-increments
          />
          <span class="rating-val">{{ Number(course.avg_rating || 0).toFixed(1) }}</span>
          <span class="rating-count">({{ course.review_count || 0 }})</span>
        </div>
        <div class="card-enrolled">
          <v-icon icon="mdi-account-group-outline" size="13" class="mr-1" />
          {{ course.enrollment_count || 0 }}
        </div>
      </div>
    </div>
  </router-link>
</template>

<script setup>
defineProps({ course: { type: Object, required: true } });
</script>

<style scoped>
.course-card {
  display: flex;
  flex-direction: column;
  background: #fff;
  border-radius: 16px;
  border: 1px solid #e7edf6;
  overflow: hidden;
  text-decoration: none;
  transition: transform 0.22s, box-shadow 0.22s;
  height: 100%;
}
.course-card:hover {
  transform: translateY(-6px);
  box-shadow: 0 20px 60px rgba(25, 118, 210, 0.15);
  border-color: #c7dcf8;
}

/* Thumbnail */
.card-thumb {
  position: relative;
  height: 175px;
  overflow: hidden;
}
.card-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.4s;
}
.course-card:hover .card-img { transform: scale(1.06); }
.card-img-overlay {
  position: absolute;
  inset: 0;
  background: linear-gradient(to bottom, transparent 50%, rgba(0,0,0,0.35));
}

/* Level badge */
.card-level-badge {
  position: absolute;
  top: 10px;
  left: 10px;
  font-size: 0.7rem;
  font-weight: 700;
  text-transform: capitalize;
  padding: 3px 10px;
  border-radius: 50px;
  backdrop-filter: blur(6px);
}
.card-level-badge.beginner    { background: rgba(34,197,94,0.85);  color: #fff; }
.card-level-badge.intermediate{ background: rgba(245,158,11,0.85); color: #fff; }
.card-level-badge.advanced    { background: rgba(239,68,68,0.85);  color: #fff; }

/* Price tag */
.card-price-tag {
  position: absolute;
  bottom: 10px;
  right: 10px;
  background: #fff;
  color: #1976d2;
  font-weight: 800;
  font-size: 0.9rem;
  padding: 3px 12px;
  border-radius: 50px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.2);
}

/* Body */
.card-body {
  padding: 16px 18px 18px;
  display: flex;
  flex-direction: column;
  flex: 1;
}
.card-category {
  font-size: 0.72rem;
  font-weight: 700;
  color: #1976d2;
  text-transform: uppercase;
  letter-spacing: 0.07em;
  margin-bottom: 6px;
}
.card-title {
  font-size: 0.97rem;
  font-weight: 700;
  color: #1e293b;
  line-height: 1.4;
  margin: 0 0 8px;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.card-instructor {
  display: flex;
  align-items: center;
  font-size: 0.82rem;
  color: #64748b;
  margin-bottom: 12px;
  flex: 1;
}

/* Footer */
.card-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  border-top: 1px solid #f1f5f9;
  padding-top: 10px;
}
.card-rating {
  display: flex;
  align-items: center;
  gap: 4px;
}
.rating-val {
  font-size: 0.82rem;
  font-weight: 700;
  color: #f59e0b;
}
.rating-count {
  font-size: 0.78rem;
  color: #94a3b8;
}
.card-enrolled {
  display: flex;
  align-items: center;
  font-size: 0.78rem;
  color: #94a3b8;
}
</style>
