<template>
  <div>
    <div class="d-flex align-center justify-space-between mb-6">
      <h1 class="text-h4 font-weight-bold">Categories</h1>
      <v-btn color="primary" prepend-icon="mdi-plus" @click="openDialog()">Add Category</v-btn>
    </div>

    <v-data-table :items="cats.categories" :headers="headers" :loading="cats.loading" item-value="id">
      <template #item.actions="{ item }">
        <v-btn icon size="small" variant="text" @click="openDialog(item)"><v-icon>mdi-pencil</v-icon></v-btn>
        <v-btn icon size="small" variant="text" color="error" @click="remove(item.id)"><v-icon>mdi-delete</v-icon></v-btn>
      </template>
    </v-data-table>

    <v-dialog v-model="dialog" max-width="500">
      <v-card>
        <v-card-title>{{ editing ? 'Edit' : 'Add' }} Category</v-card-title>
        <v-card-text>
          <v-text-field v-model="form.name" label="Name" variant="outlined" class="mb-3" />
          <v-textarea v-model="form.description" label="Description" variant="outlined" rows="3" />
        </v-card-text>
        <v-card-actions>
          <v-spacer />
          <v-btn @click="dialog = false">Cancel</v-btn>
          <v-btn color="primary" :loading="saving" @click="save">Save</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useCategoriesStore } from '@/stores/categories';
import { categoriesApi } from '@/api';

const cats = useCategoriesStore();
const dialog = ref(false);
const editing = ref(null);
const saving = ref(false);
const form = ref({ name: '', description: '' });

const headers = [
  { title: 'Name', key: 'name', sortable: true },
  { title: 'Description', key: 'description' },
  { title: 'Actions', key: 'actions', sortable: false },
];

function openDialog(item = null) {
  editing.value = item;
  form.value = item ? { name: item.name, description: item.description } : { name: '', description: '' };
  dialog.value = true;
}

async function save() {
  saving.value = true;
  try {
    if (editing.value) {
      await categoriesApi.update(editing.value.id, form.value);
    } else {
      await categoriesApi.create(form.value);
    }
    await cats.fetch();
    dialog.value = false;
  } finally {
    saving.value = false;
  }
}

async function remove(id) {
  if (!confirm('Delete this category?')) return;
  await categoriesApi.remove(id);
  await cats.fetch();
}

onMounted(() => cats.fetch());
</script>

