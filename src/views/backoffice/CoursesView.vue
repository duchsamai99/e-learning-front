<template>
  <div>
    <div class="d-flex align-center justify-space-between mb-6">
      <div>
        <h1 class="text-h5 font-weight-bold">Online Classes</h1>
        <p class="text-body-2 text-grey mb-0">Self-paced classes with lessons, videos, quizzes, and online enrollment.</p>
      </div>
      <v-btn color="primary" prepend-icon="mdi-plus" to="/admin/my-courses/new">New Online Class</v-btn>
    </div>

    <v-card>
      <v-card-text>
        <v-text-field
          v-model="search"
          placeholder="Search online classes..."
          prepend-inner-icon="mdi-magnify"
          variant="outlined"
          density="compact"
          clearable
          class="mb-4"
          style="max-width:340px"
        />
      </v-card-text>

      <v-data-table
        :items="courses"
        :headers="headers"
        :loading="loading"
        :search="search"
        item-value="id"
      >
        <template #item.status="{ item }">
          <v-chip :color="statusColor(item.status)" size="small" variant="tonal">{{ item.status }}</v-chip>
        </template>
        <template #item.level="{ item }">
          <v-chip :color="levelColor(item.level)" size="small" variant="outlined">{{ item.level }}</v-chip>
        </template>
        <template #item.price="{ item }">
          {{ item.price > 0 ? '$' + Number(item.price).toFixed(2) : 'Free' }}
        </template>
        <template #item.actions="{ item }">
          <v-btn icon size="small" variant="text" color="primary" :to="`/admin/my-courses/${item.id}/edit`">
            <v-icon>mdi-pencil</v-icon>
            <v-tooltip activator="parent">Edit Online Class</v-tooltip>
          </v-btn>
          <v-btn icon size="small" variant="text" color="secondary" :to="`/admin/my-courses/${item.id}/lessons`">
            <v-icon>mdi-format-list-bulleted</v-icon>
            <v-tooltip activator="parent">Manage Lessons</v-tooltip>
          </v-btn>
          <v-btn icon size="small" variant="text" color="warning" :to="`/admin/my-courses/${item.id}/quiz`">
            <v-icon>mdi-help-circle</v-icon>
            <v-tooltip activator="parent">Create or Manage Quiz</v-tooltip>
          </v-btn>
          <v-btn icon size="small" variant="text" color="primary" :to="`/courses/${item.id}`">
            <v-icon>mdi-eye</v-icon>
            <v-tooltip activator="parent">View Online Class</v-tooltip>
          </v-btn>
          <v-btn icon size="small" variant="text" color="error" @click="confirmDelete(item)">
            <v-icon>mdi-delete</v-icon>
            <v-tooltip activator="parent">Delete</v-tooltip>
          </v-btn>
        </template>
      </v-data-table>
    </v-card>

    <v-dialog v-model="deleteDialog" max-width="420">
      <v-card>
        <v-card-title class="text-h6">Delete Online Class</v-card-title>
        <v-card-text>Are you sure you want to delete <strong>{{ deletingItem?.title }}</strong>?</v-card-text>
        <v-card-actions>
          <v-spacer />
          <v-btn @click="deleteDialog = false">Cancel</v-btn>
          <v-btn color="error" :loading="deleting" @click="doDelete">Delete</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { coursesApi } from '@/api';

const courses = ref([]);
const loading = ref(true);
const search = ref('');
const deleteDialog = ref(false);
const deletingItem = ref(null);
const deleting = ref(false);

const headers = [
  { title: 'Title', key: 'title', sortable: true },
  { title: 'Instructor', key: 'instructor_name', sortable: true },
  { title: 'Category', key: 'category_name' },
  { title: 'Level', key: 'level' },
  { title: 'Price', key: 'price', sortable: true },
  { title: 'Status', key: 'status' },
  { title: 'Enrolled', key: 'enrollment_count', sortable: true },
  { title: 'Actions', key: 'actions', sortable: false },
];

function statusColor(s) { return { published: 'success', draft: 'warning', archived: 'grey' }[s] || 'grey'; }
function levelColor(l) { return { beginner: 'success', intermediate: 'warning', advanced: 'error' }[l] || 'grey'; }

function confirmDelete(item) { deletingItem.value = item; deleteDialog.value = true; }

async function doDelete() {
  deleting.value = true;
  try {
    await coursesApi.remove(deletingItem.value.id);
    courses.value = courses.value.filter(c => c.id !== deletingItem.value.id);
    deleteDialog.value = false;
  } finally { deleting.value = false; }
}

onMounted(async () => {
  try {
    const { data } = await coursesApi.list({ limit: 999 });
    courses.value = data.courses;
  } finally { loading.value = false; }
});
</script>

