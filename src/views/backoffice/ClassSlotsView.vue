<template>
  <div>
    <div class="d-flex align-center justify-space-between mb-6">
      <div>
        <h1 class="text-h5 font-weight-bold">Time Slots</h1>
        <p class="text-grey text-body-2 mt-1">{{ className }}</p>
      </div>
      <v-btn color="deep-purple" prepend-icon="mdi-plus" @click="openDialog()">Add Slot</v-btn>
    </div>

    <v-card>
      <v-data-table :items="slots" :headers="headers" :loading="loading" item-value="id">
        <template #item.start_datetime="{ item }">
          <div>
            <div class="font-weight-medium">{{ formatDate(item.start_datetime) }}</div>
            <div class="text-caption text-grey">{{ formatTime(item.start_datetime) }} – {{ formatTime(item.end_datetime) }}</div>
          </div>
        </template>
        <template #item.seats="{ item }">
          <v-chip :color="seatColor(item)" size="small" variant="tonal">
            {{ item.registered_count }}/{{ item.max_students }}
          </v-chip>
        </template>
        <template #item.status="{ item }">
          <v-chip :color="slotStatusColor(item.status)" size="small" variant="tonal">{{ item.status }}</v-chip>
        </template>
        <template #item.actions="{ item }">
          <v-btn icon size="small" variant="text" color="primary" @click="openDialog(item)">
            <v-icon>mdi-pencil</v-icon>
          </v-btn>
          <v-btn icon size="small" variant="text" color="error" @click="doDelete(item.id)">
            <v-icon>mdi-delete</v-icon>
          </v-btn>
        </template>
      </v-data-table>
    </v-card>

    <!-- Slot dialog -->
    <v-dialog v-model="dialog" max-width="520" persistent>
      <v-card>
        <v-card-title class="pa-4 pb-0">
          <v-icon icon="mdi-calendar-clock" color="deep-purple" class="mr-2" />
          {{ editing ? 'Edit Slot' : 'New Time Slot' }}
        </v-card-title>
        <v-divider class="mt-3" />
        <v-card-text class="pa-5">
          <v-form ref="formRef">
            <v-text-field v-model="form.start_datetime" label="Start Date & Time"
              type="datetime-local" variant="outlined" :rules="[r => !!r || 'Required']" class="mb-3" />
            <v-text-field v-model="form.end_datetime" label="End Date & Time"
              type="datetime-local" variant="outlined" :rules="[r => !!r || 'Required']" class="mb-3" />
            <v-text-field v-model.number="form.max_students" label="Max Students" type="number"
              min="1" variant="outlined" class="mb-3" />
            <v-select v-if="editing" v-model="form.status" label="Status"
              :items="['open','full','cancelled']" variant="outlined" />
          </v-form>
        </v-card-text>
        <v-divider />
        <v-card-actions class="pa-4">
          <v-spacer />
          <v-btn variant="text" @click="dialog = false">Cancel</v-btn>
          <v-btn color="deep-purple" :loading="saving" @click="save">Save</v-btn>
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
import { useRoute } from 'vue-router';
import { classApi } from '@/api';

const route    = useRoute();
const classId  = route.params.id;
const slots    = ref([]);
const loading  = ref(true);
const className = ref('');
const dialog   = ref(false);
const editing  = ref(null);
const saving   = ref(false);
const formRef  = ref();
const snackbar = ref({ show: false, text: '', color: 'success' });

const headers = [
  { title: 'Date & Time', key: 'start_datetime', sortable: true },
  { title: 'Seats',       key: 'seats',          sortable: false },
  { title: 'Status',      key: 'status' },
  { title: 'Actions',     key: 'actions',        sortable: false },
];

const defaultForm = () => ({ start_datetime: '', end_datetime: '', max_students: 20, status: 'open' });
const form = ref(defaultForm());

function formatDate(d) { return new Date(d).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' }); }
function formatTime(d) { return new Date(d).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }); }
function seatColor(s)  { return s.registered_count >= s.max_students ? 'error' : s.registered_count / s.max_students >= 0.8 ? 'warning' : 'success'; }
function slotStatusColor(s) { return { open: 'success', full: 'error', cancelled: 'grey' }[s] || 'grey'; }
function notify(text, color = 'success') { snackbar.value = { show: true, text, color }; }

function toLocalInput(d) {
  if (!d) return '';
  const dt = new Date(d);
  const pad = n => n.toString().padStart(2, '0');
  return `${dt.getFullYear()}-${pad(dt.getMonth()+1)}-${pad(dt.getDate())}T${pad(dt.getHours())}:${pad(dt.getMinutes())}`;
}

function openDialog(item = null) {
  editing.value = item;
  form.value = item
    ? { start_datetime: toLocalInput(item.start_datetime), end_datetime: toLocalInput(item.end_datetime), max_students: item.max_students, status: item.status }
    : defaultForm();
  dialog.value = true;
}

async function save() {
  const { valid } = await formRef.value.validate();
  if (!valid) return;
  saving.value = true;
  try {
    if (editing.value) {
      await classApi.updateSlot(editing.value.id, form.value);
      notify('Slot updated!');
    } else {
      await classApi.addSlot(classId, form.value);
      notify('Slot added!');
    }
    dialog.value = false;
    await load();
  } catch (err) { notify(err.response?.data?.message || 'Failed', 'error'); }
  finally { saving.value = false; }
}

async function doDelete(id) {
  if (!confirm('Delete this slot?')) return;
  await classApi.deleteSlot(id);
  slots.value = slots.value.filter(s => s.id !== id);
  notify('Slot deleted');
}

async function load() {
  loading.value = true;
  try {
    const [slotsRes, clsRes] = await Promise.all([
      classApi.slots(classId),
      classApi.get(classId),
    ]);
    slots.value    = slotsRes.data;
    className.value = clsRes.data.title;
  } finally { loading.value = false; }
}

onMounted(load);
</script>
