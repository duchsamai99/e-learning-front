<template>
  <div>
    <div class="d-flex align-center justify-space-between mb-6">
      <h1 class="text-h5 font-weight-bold">My Online Classes</h1>
      <v-btn color="primary" prepend-icon="mdi-plus" to="/admin/my-courses/new">New Online Class</v-btn>
    </div>

    <v-card>
      <v-data-table
        :items="myCourses"
        :headers="headers"
        :loading="loading"
        item-value="id"
      >
        <template #item.status="{ item }">
          <v-chip :color="statusColor(item.status)" size="small" variant="tonal">{{ item.status }}</v-chip>
        </template>
        <template #item.price="{ item }">
          {{ item.price > 0 ? '$' + Number(item.price).toFixed(2) : 'Free' }}
        </template>
        <template #item.actions="{ item }">
          <v-btn icon size="small" variant="text" color="primary" :to="`/admin/my-courses/${item.id}/edit`">
            <v-icon>mdi-pencil</v-icon>
            <v-tooltip activator="parent">Edit</v-tooltip>
          </v-btn>
          <v-btn icon size="small" variant="text" color="secondary" :to="`/admin/my-courses/${item.id}/lessons`">
            <v-icon>mdi-format-list-bulleted</v-icon>
            <v-tooltip activator="parent">Lessons</v-tooltip>
          </v-btn>
          <v-btn icon size="small" variant="text" color="warning" :to="`/admin/my-courses/${item.id}/quiz`">
            <v-icon>mdi-help-circle</v-icon>
            <v-tooltip activator="parent">Quiz</v-tooltip>
          </v-btn>
          <v-btn icon size="small" variant="text" color="error" @click="confirmDelete(item)">
            <v-icon>mdi-delete</v-icon>
            <v-tooltip activator="parent">Delete</v-tooltip>
          </v-btn>
        </template>
      </v-data-table>
    </v-card>

    <v-dialog v-model="deleteDialog" max-width="400">
      <v-card>
        <v-card-title>Delete Online Class</v-card-title>
        <v-card-text>Are you sure you want to delete "{{ deletingCourse?.title }}"?</v-card-text>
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
import { usersApi } from '@/api';
import { useCoursesStore } from '@/stores/courses';

const courses = useCoursesStore();
const myCourses = ref([]);
const loading = ref(true);
const deleteDialog = ref(false);
const deletingCourse = ref(null);
const deleting = ref(false);

const headers = [
  { title: 'Title', key: 'title', sortable: true },
  { title: 'Level', key: 'level' },
  { title: 'Price', key: 'price' },
  { title: 'Status', key: 'status' },
  { title: 'Enrolled', key: 'enrollment_count' },
  { title: 'Actions', key: 'actions', sortable: false },
];

function statusColor(s) {
  return { published: 'success', draft: 'warning', archived: 'grey' }[s] || 'grey';
}

function confirmDelete(item) {
  deletingCourse.value = item;
  deleteDialog.value = true;
}

async function doDelete() {
  deleting.value = true;
  try {
    await courses.deleteCourse(deletingCourse.value.id);
    myCourses.value = myCourses.value.filter(c => c.id !== deletingCourse.value.id);
    deleteDialog.value = false;
  } finally {
    deleting.value = false;
  }
}

onMounted(async () => {
  try {
    const { data } = await usersApi.myCourses();
    myCourses.value = data;
  } finally {
    loading.value = false;
  }
});
</script>

