<template>
  <div>
    <h1 class="text-h5 font-weight-bold mb-6">Overview</h1>

    <v-row>
      <v-col cols="12" sm="4" v-for="s in statCards" :key="s.label">
        <v-card :color="s.color" variant="tonal" rounded="lg">
          <v-card-text class="d-flex align-center justify-space-between pa-5">
            <div>
              <div class="text-h3 font-weight-bold">{{ s.value }}</div>
              <div class="text-body-1 mt-1 font-weight-medium">{{ s.label }}</div>
            </div>
            <v-icon :icon="s.icon" size="52" :color="s.color" class="opacity-30" />
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>

    <template v-if="auth.isAdmin">
      <h2 class="text-h6 font-weight-bold mt-8 mb-4">Quick Actions</h2>
      <v-row>
        <v-col cols="12" sm="6" md="3" v-for="action in adminActions" :key="action.to">
          <v-card :to="action.to" hover rounded="lg" variant="outlined">
            <v-card-text class="text-center pa-6">
              <v-icon :icon="action.icon" size="40" :color="action.color" class="mb-3" />
              <div class="font-weight-medium">{{ action.title }}</div>
            </v-card-text>
          </v-card>
        </v-col>
      </v-row>
    </template>

    <template v-if="auth.isInstructor">
      <h2 class="text-h6 font-weight-bold mt-8 mb-4">My Online Classes</h2>
      <v-row v-if="myCourses.length === 0">
        <v-col cols="12">
          <v-card variant="outlined" class="text-center pa-8">
            <v-icon icon="mdi-book-plus-outline" size="64" color="grey" />
            <p class="text-grey mt-2">No courses yet.</p>
            <v-btn color="primary" to="/admin/my-courses/new" class="mt-3">Create First Online Class</v-btn>
          </v-card>
        </v-col>
      </v-row>
      <v-row v-else>
        <v-col v-for="c in myCourses.slice(0, 4)" :key="c.id" cols="12" sm="6" md="3">
          <v-card :to="`/admin/my-courses/${c.id}/edit`" hover rounded="lg">
            <v-card-title class="text-body-2 font-weight-bold" style="white-space:normal">{{ c.title }}</v-card-title>
            <v-card-text>
              <v-chip :color="statusColor(c.status)" size="x-small" variant="tonal">{{ c.status }}</v-chip>
              <span class="text-caption text-grey ml-2">{{ c.enrollment_count }} enrolled</span>
            </v-card-text>
          </v-card>
        </v-col>
      </v-row>
    </template>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { useAuthStore } from '@/stores/auth';
import { usersApi } from '@/api';

const auth = useAuthStore();
const rawStats = ref({ users: '-', courses: '-', enrollments: '-' });
const myCourses = ref([]);

const statCards = computed(() => [
  { label: 'Total Users', value: rawStats.value.users, color: 'primary', icon: 'mdi-account-group' },
  { label: 'Online Classes', value: rawStats.value.courses, color: 'success', icon: 'mdi-laptop' },
  { label: 'Enrollments', value: rawStats.value.enrollments, color: 'warning', icon: 'mdi-school' },
]);

const adminActions = [
  { to: '/admin/users', title: 'Manage Users', icon: 'mdi-account-group', color: 'primary' },
  { to: '/admin/categories', title: 'Categories', icon: 'mdi-tag-multiple', color: 'success' },
  { to: '/admin/courses', title: 'Online Classes', icon: 'mdi-laptop', color: 'warning' },
  { to: '/admin/my-courses/new', title: 'New Online Class', icon: 'mdi-plus-circle', color: 'error' },
];

function statusColor(s) { return { published: 'success', draft: 'warning', archived: 'grey' }[s] || 'grey'; }

onMounted(async () => {
  if (auth.isAdmin) {
    try { const { data } = await usersApi.stats(); rawStats.value = data; } catch {}
  }
  if (auth.isInstructor) {
    try { const { data } = await usersApi.myCourses(); myCourses.value = data; } catch {}
  }
});
</script>

