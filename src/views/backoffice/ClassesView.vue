<template>
  <div>
    <div class="d-flex align-center justify-space-between mb-6">
      <div>
        <h1 class="text-h5 font-weight-bold">In-Person Classes</h1>
        <p class="text-body-2 text-grey mb-0">Venue-based classes with scheduled time slots and registrations.</p>
      </div>
      <v-btn color="deep-purple" prepend-icon="mdi-plus" @click="openDialog()">New In-Person Class</v-btn>
    </div>

    <v-card>
      <v-data-table :items="classes" :headers="headers" :loading="loading" item-value="id">
        <template #item.status="{ item }">
          <v-chip :color="statusColor(item.status)" size="small" variant="tonal">{{ item.status }}</v-chip>
        </template>
        <template #item.price="{ item }">
          {{ item.price > 0 ? '$' + Number(item.price).toFixed(2) : 'Free' }}
        </template>
        <template #item.actions="{ item }">
          <v-btn icon size="small" variant="text" color="primary" @click="openDialog(item)">
            <v-icon>mdi-pencil</v-icon><v-tooltip activator="parent">Edit</v-tooltip>
          </v-btn>
          <v-btn icon size="small" variant="text" color="secondary" :to="`/admin/classes/${item.id}/slots`">
            <v-icon>mdi-calendar-clock</v-icon><v-tooltip activator="parent">Time Slots</v-tooltip>
          </v-btn>
          <v-btn icon size="small" variant="text" color="info" :to="`/admin/classes/${item.id}/registrations`">
            <v-icon>mdi-account-group</v-icon><v-tooltip activator="parent">Registrations</v-tooltip>
          </v-btn>
          <v-btn icon size="small" variant="text" color="error" @click="confirmDelete(item)">
            <v-icon>mdi-delete</v-icon><v-tooltip activator="parent">Delete</v-tooltip>
          </v-btn>
        </template>
      </v-data-table>
    </v-card>

    <!-- Class Dialog -->
    <v-dialog v-model="dialog" max-width="680" persistent scrollable>
      <v-card>
        <v-card-title class="pa-4 pb-0">
          <v-icon icon="mdi-school" color="deep-purple" class="mr-2" />
          {{ editing ? 'Edit In-Person Class' : 'New In-Person Class' }}
        </v-card-title>
        <v-divider class="mt-3" />
        <v-card-text class="pa-5" style="max-height:75vh">
          <v-form ref="formRef">
            <v-row>
              <v-col cols="12">
                <v-text-field v-model="form.title" label="In-Person Class Title" variant="outlined"
                  :rules="[r => !!r || 'Required']" />
              </v-col>
              <v-col cols="12">
                <v-textarea v-model="form.description" label="Description" variant="outlined" rows="3" />
              </v-col>
              <v-col cols="12" sm="6">
                <v-select v-model="form.category_id" label="Category"
                  :items="categories.map(c => ({ title: c.name, value: c.id }))"
                  variant="outlined" clearable />
              </v-col>
              <v-col cols="12" sm="6">
                <v-select v-model="form.level" label="Level"
                  :items="['beginner','intermediate','advanced']" variant="outlined" />
              </v-col>
              <v-col cols="12" sm="6">
                <v-text-field v-model.number="form.price" label="Price ($)" type="number"
                  min="0" step="0.01" variant="outlined" />
              </v-col>
              <v-col cols="12" sm="6">
                <v-text-field v-model.number="form.max_students" label="Max Students" type="number"
                  min="1" variant="outlined" />
              </v-col>
              <v-col cols="12">
                <v-text-field v-model="form.location" label="Location / Venue" variant="outlined"
                  prepend-inner-icon="mdi-map-marker" />
              </v-col>
              <v-col cols="12">
                <v-text-field v-model="form.thumbnail" label="Thumbnail URL" variant="outlined"
                  prepend-inner-icon="mdi-image" />
              </v-col>
              <v-col cols="12" sm="6">
                <v-select v-model="form.status" label="Status"
                  :items="['draft','published','archived']" variant="outlined" />
              </v-col>
            </v-row>
          </v-form>
        </v-card-text>
        <v-divider />
        <v-card-actions class="pa-4">
          <v-spacer />
          <v-btn variant="text" @click="dialog = false">Cancel</v-btn>
          <v-btn color="deep-purple" :loading="saving" @click="save">Save In-Person Class</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <!-- Delete dialog -->
    <v-dialog v-model="deleteDialog" max-width="420">
      <v-card>
        <v-card-title class="text-h6 pa-4">Delete In-Person Class</v-card-title>
        <v-card-text>Delete <strong>{{ deletingItem?.title }}</strong>? All slots and registrations will be removed.</v-card-text>
        <v-card-actions>
          <v-spacer />
          <v-btn variant="text" @click="deleteDialog = false">Cancel</v-btn>
          <v-btn color="error" :loading="deleting" @click="doDelete">Delete</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <v-snackbar v-model="snackbar.show" :color="snackbar.color" timeout="3000" location="top">
      {{ snackbar.text }}
    </v-snackbar>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { classApi, categoriesApi } from '@/api';

const classes     = ref([]);
const categories  = ref([]);
const loading     = ref(true);
const dialog      = ref(false);
const editing     = ref(null);
const saving      = ref(false);
const deleteDialog = ref(false);
const deletingItem = ref(null);
const deleting    = ref(false);
const formRef     = ref();
const snackbar    = ref({ show: false, text: '', color: 'success' });

const headers = [
  { title: 'Title',    key: 'title',         sortable: true },
  { title: 'Location', key: 'location' },
  { title: 'Level',    key: 'level' },
  { title: 'Price',    key: 'price',         sortable: true },
  { title: 'Max',      key: 'max_students' },
  { title: 'Status',   key: 'status' },
  { title: 'Actions',  key: 'actions',       sortable: false },
];

const defaultForm = () => ({ title: '', description: '', category_id: null, level: 'beginner', price: 0, max_students: 20, location: '', thumbnail: '', status: 'draft' });
const form = ref(defaultForm());

function statusColor(s) { return { published: 'success', draft: 'warning', archived: 'grey' }[s] || 'grey'; }
function notify(text, color = 'success') { snackbar.value = { show: true, text, color }; }

function openDialog(item = null) {
  editing.value = item;
  form.value = item
    ? { title: item.title, description: item.description || '', category_id: item.category_id, level: item.level, price: item.price, max_students: item.max_students, location: item.location || '', thumbnail: item.thumbnail || '', status: item.status }
    : defaultForm();
  dialog.value = true;
}

async function save() {
  const { valid } = await formRef.value.validate();
  if (!valid) return;
  saving.value = true;
  try {
    if (editing.value) {
      await classApi.update(editing.value.id, form.value);
      notify('Class updated!');
    } else {
      await classApi.create(form.value);
      notify('Class created!');
    }
    dialog.value = false;
    await load();
  } catch (err) { notify(err.response?.data?.message || 'Save failed', 'error'); }
  finally { saving.value = false; }
}

function confirmDelete(item) { deletingItem.value = item; deleteDialog.value = true; }

async function doDelete() {
  deleting.value = true;
  try {
    await classApi.remove(deletingItem.value.id);
    classes.value = classes.value.filter(c => c.id !== deletingItem.value.id);
    deleteDialog.value = false;
    notify('Class deleted');
  } finally { deleting.value = false; }
}

async function load() {
  loading.value = true;
  try {
    const [clsRes, catRes] = await Promise.all([
      classApi.list({ limit: 999, status: 'all' }),
      categoriesApi.list(),
    ]);
    classes.value = clsRes.data.classes || [];
    categories.value = catRes.data;
  } finally { loading.value = false; }
}

onMounted(load);
</script>
