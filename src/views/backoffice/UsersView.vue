<template>
  <v-container class="py-8">
    <h1 class="text-h4 font-weight-bold mb-6">Users</h1>

    <v-data-table :items="users" :headers="headers" :loading="loading" item-value="id">
      <template #item.role="{ item }">
        <v-chip :color="roleColor(item.role)" size="small">{{ item.role }}</v-chip>
      </template>
      <template #item.created_at="{ item }">
        {{ new Date(item.created_at).toLocaleDateString() }}
      </template>
    </v-data-table>
  </v-container>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { usersApi } from '@/api';

const users = ref([]);
const loading = ref(true);
const headers = [
  { title: 'Name', key: 'name', sortable: true },
  { title: 'Email', key: 'email', sortable: true },
  { title: 'Role', key: 'role' },
  { title: 'Joined', key: 'created_at', sortable: true },
];

function roleColor(r) {
  return { admin: 'error', instructor: 'primary', student: 'success' }[r] || 'grey';
}

onMounted(async () => {
  try {
    const { data } = await usersApi.list();
    users.value = data;
  } finally {
    loading.value = false;
  }
});
</script>

