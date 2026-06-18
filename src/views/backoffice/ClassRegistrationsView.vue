<template>
  <div>
    <div class="mb-6">
      <h1 class="text-h5 font-weight-bold">Registrations</h1>
      <p class="text-grey text-body-2 mt-1">{{ className }}</p>
    </div>

    <v-row class="mb-4">
      <v-col v-for="s in summary" :key="s.label" cols="6" sm="3">
        <v-card :color="s.color" variant="tonal" rounded="lg">
          <v-card-text class="pa-4 text-center">
            <div class="text-h4 font-weight-bold">{{ s.value }}</div>
            <div class="text-body-2">{{ s.label }}</div>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>

    <v-card>
      <v-card-text>
        <v-text-field v-model="search" placeholder="Search..." prepend-inner-icon="mdi-magnify"
          variant="outlined" density="compact" style="max-width:300px" />
      </v-card-text>
      <v-data-table :items="registrations" :headers="headers" :loading="loading"
        :search="search" item-value="id">
        <template #item.start_datetime="{ item }">
          <div class="text-body-2">
            <div>{{ formatDate(item.start_datetime) }}</div>
            <div class="text-grey">{{ formatTime(item.start_datetime) }}</div>
          </div>
        </template>
        <template #item.payment_status="{ item }">
          <v-chip :color="payColor(item.payment_status)" size="small" variant="tonal">
            {{ item.payment_status }}
          </v-chip>
        </template>
        <template #item.amount="{ item }">
          {{ item.amount ? '$' + Number(item.amount).toFixed(2) : '—' }}
        </template>
        <template #item.registered_at="{ item }">
          {{ formatDate(item.registered_at) }}
        </template>
      </v-data-table>
    </v-card>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { useRoute } from 'vue-router';
import { classApi } from '@/api';

const route    = useRoute();
const classId  = route.params.id;
const registrations = ref([]);
const loading  = ref(true);
const className = ref('');
const search   = ref('');

const headers = [
  { title: 'Student',  key: 'user_name',       sortable: true },
  { title: 'Email',    key: 'email' },
  { title: 'Slot',     key: 'start_datetime',  sortable: true },
  { title: 'Amount',   key: 'amount',          sortable: true },
  { title: 'Status',   key: 'payment_status' },
  { title: 'Registered', key: 'registered_at', sortable: true },
];

const summary = computed(() => [
  { label: 'Total',   value: registrations.value.length,                                          color: 'primary' },
  { label: 'Paid',    value: registrations.value.filter(r => r.payment_status === 'paid').length,  color: 'success' },
  { label: 'Pending', value: registrations.value.filter(r => r.payment_status === 'pending').length, color: 'warning' },
  { label: 'Failed',  value: registrations.value.filter(r => r.payment_status === 'failed').length,  color: 'error' },
]);

function formatDate(d) { return d ? new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : '—'; }
function formatTime(d) { return d ? new Date(d).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }) : ''; }
function payColor(s)   { return { paid: 'success', pending: 'warning', failed: 'error', refunded: 'grey' }[s] || 'grey'; }

onMounted(async () => {
  try {
    const [regRes, clsRes] = await Promise.all([
      classApi.registrations(classId),
      classApi.get(classId),
    ]);
    registrations.value = regRes.data;
    className.value     = clsRes.data.title;
  } finally { loading.value = false; }
});
</script>
