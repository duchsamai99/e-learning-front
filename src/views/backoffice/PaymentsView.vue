<template>
  <div>
    <div class="d-flex align-center justify-space-between mb-6">
      <div>
        <h1 class="text-h5 font-weight-bold">Payment History</h1>
        <p class="text-body-2 text-grey mt-1">All transactions from online courses and in-person classes</p>
      </div>
      <v-btn prepend-icon="mdi-download" variant="outlined" color="primary" @click="exportCSV">
        Export CSV
      </v-btn>
    </div>

    <!-- Stats cards -->
    <v-row class="mb-6">
      <v-col v-for="stat in statCards" :key="stat.label" cols="12" sm="6" md="3">
        <v-card rounded="lg" :color="stat.bg" variant="tonal">
          <v-card-text class="pa-4">
            <div class="d-flex align-center justify-space-between">
              <div>
                <div class="text-caption text-grey-darken-1 font-weight-bold text-uppercase mb-1">{{ stat.label }}</div>
                <div class="text-h5 font-weight-bold" :class="`text-${stat.color}`">{{ stat.value }}</div>
              </div>
              <v-avatar :color="stat.color" size="44" variant="tonal">
                <v-icon :icon="stat.icon" size="22" />
              </v-avatar>
            </div>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>

    <!-- Filters -->
    <v-card rounded="lg" class="mb-4">
      <v-card-text class="pa-4">
        <v-row align="center">
          <v-col cols="12" md="4">
            <v-text-field
              v-model="search"
              label="Search by name, email, or transaction ID"
              prepend-inner-icon="mdi-magnify"
              variant="outlined"
              density="compact"
              hide-details
              clearable
              @update:model-value="onFilter"
            />
          </v-col>
          <v-col cols="6" md="2">
            <v-select
              v-model="filterStatus"
              label="Status"
              :items="statusOptions"
              variant="outlined"
              density="compact"
              hide-details
              clearable
              @update:model-value="onFilter"
            />
          </v-col>
          <v-col cols="6" md="2">
            <v-select
              v-model="filterType"
              label="Type"
              :items="typeOptions"
              variant="outlined"
              density="compact"
              hide-details
              clearable
              @update:model-value="onFilter"
            />
          </v-col>
          <v-col cols="12" md="4" class="d-flex align-center" style="gap:8px">
            <v-chip
              v-for="s in ['success','pending','failed']"
              :key="s"
              :color="statusColor(s)"
              variant="tonal"
              size="small"
              class="cursor-pointer"
              :variant="filterStatus === s ? 'elevated' : 'tonal'"
              @click="filterStatus = filterStatus === s ? null : s; onFilter()"
            >
              {{ s }} ({{ stats[s + '_count'] || 0 }})
            </v-chip>
          </v-col>
        </v-row>
      </v-card-text>
    </v-card>

    <!-- Table -->
    <v-card rounded="lg">
      <v-data-table
        :headers="headers"
        :items="payments"
        :loading="loading"
        :items-per-page="limit"
        hide-default-footer
        item-value="id"
        hover
      >
        <!-- Transaction ID -->
        <template #item.tran_id="{ item }">
          <span class="font-weight-bold text-caption" style="font-family:monospace">{{ item.tran_id }}</span>
        </template>

        <!-- User -->
        <template #item.user_name="{ item }">
          <div>
            <div class="font-weight-medium text-body-2">{{ item.user_name }}</div>
            <div class="text-caption text-grey">{{ item.user_email }}</div>
          </div>
        </template>

        <!-- Type & Subject -->
        <template #item.subject="{ item }">
          <div>
            <v-chip
              size="x-small"
              :color="item.course_id ? 'primary' : 'deep-purple'"
              variant="tonal"
              class="mb-1"
            >
              {{ item.course_id ? 'Online Course' : 'In-Person Class' }}
            </v-chip>
            <div class="text-caption text-grey-darken-1" style="max-width:200px;white-space:normal">
              {{ item.course_title || item.class_title || '—' }}
            </div>
          </div>
        </template>

        <!-- Amount -->
        <template #item.amount="{ item }">
          <span class="font-weight-bold text-body-2">
            ${{ Number(item.amount).toFixed(2) }}
          </span>
        </template>

        <!-- Status -->
        <template #item.status="{ item }">
          <v-chip
            :color="statusColor(item.status)"
            variant="tonal"
            size="small"
            :prepend-icon="statusIcon(item.status)"
          >
            {{ item.status }}
          </v-chip>
        </template>

        <!-- Date -->
        <template #item.created_at="{ item }">
          <div class="text-body-2">{{ formatDate(item.created_at) }}</div>
          <div class="text-caption text-grey">{{ formatTime(item.created_at) }}</div>
        </template>

        <!-- Actions -->
        <template #item.actions="{ item }">
          <v-btn icon size="x-small" variant="text" @click="viewDetail(item)">
            <v-icon>mdi-eye-outline</v-icon>
          </v-btn>
        </template>

        <template #bottom />
      </v-data-table>

      <!-- Pagination -->
      <div class="d-flex align-center justify-space-between px-4 py-3 border-t">
        <div class="text-caption text-grey">
          Showing {{ (page - 1) * limit + 1 }}–{{ Math.min(page * limit, total) }} of {{ total }} transactions
        </div>
        <v-pagination v-model="page" :length="totalPages" density="compact" @update:model-value="load" />
      </div>
    </v-card>

    <!-- Detail dialog -->
    <v-dialog v-model="dialog" max-width="520">
      <v-card rounded="xl" v-if="selected">
        <v-card-title class="pa-5 pb-2 d-flex align-center justify-space-between">
          <span class="font-weight-bold">Transaction Detail</span>
          <v-btn icon size="small" variant="text" @click="dialog=false"><v-icon>mdi-close</v-icon></v-btn>
        </v-card-title>
        <v-divider />
        <v-card-text class="pa-5">
          <div class="text-center mb-5">
            <v-chip :color="statusColor(selected.status)" variant="tonal" size="large" :prepend-icon="statusIcon(selected.status)">
              {{ selected.status.toUpperCase() }}
            </v-chip>
            <div class="text-h4 font-weight-bold mt-2">${{ Number(selected.amount).toFixed(2) }}</div>
          </div>

          <v-list density="compact" lines="two">
            <v-list-item title="Transaction ID" :subtitle="selected.tran_id" />
            <v-divider />
            <v-list-item title="Customer" :subtitle="selected.user_name + ' · ' + selected.user_email" />
            <v-divider />
            <v-list-item :title="selected.course_id ? 'Course' : 'Class'" :subtitle="selected.course_title || selected.class_title || '—'" />
            <v-divider />
            <v-list-item title="Type" :subtitle="selected.course_id ? 'Online Course Enrollment' : 'In-Person Class Registration'" />
            <v-divider />
            <v-list-item title="Date" :subtitle="formatDate(selected.created_at) + ' at ' + formatTime(selected.created_at)" />
            <v-divider />
            <v-list-item v-if="selected.updated_at" title="Last Updated" :subtitle="formatDate(selected.updated_at) + ' at ' + formatTime(selected.updated_at)" />
          </v-list>
        </v-card-text>
      </v-card>
    </v-dialog>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { paymentApi } from '@/api';

const payments = ref([]);
const loading  = ref(false);
const total    = ref(0);
const page     = ref(1);
const limit    = 20;
const search   = ref('');
const filterStatus = ref(null);
const filterType   = ref(null);
const dialog   = ref(false);
const selected = ref(null);
const stats    = ref({});

const statusOptions = ['success', 'pending', 'failed'];
const typeOptions   = [
  { title: 'Online Course', value: 'course' },
  { title: 'In-Person Class', value: 'class' },
];

const headers = [
  { title: 'Transaction ID', key: 'tran_id', width: 160 },
  { title: 'Customer',       key: 'user_name' },
  { title: 'Type & Subject', key: 'subject', sortable: false },
  { title: 'Amount',         key: 'amount', align: 'end' },
  { title: 'Status',         key: 'status' },
  { title: 'Date',           key: 'created_at' },
  { title: '',               key: 'actions', sortable: false, width: 60 },
];

const totalPages = computed(() => Math.ceil(total.value / limit));

const statCards = computed(() => [
  { label: 'Total Revenue',    value: '$' + Number(stats.value.total_revenue || 0).toFixed(2), icon: 'mdi-cash-multiple',     color: 'success', bg: 'success' },
  { label: 'Successful',       value: stats.value.success_count || 0,                          icon: 'mdi-check-circle',       color: 'success', bg: 'success' },
  { label: 'Pending',          value: stats.value.pending_count || 0,                          icon: 'mdi-clock-outline',      color: 'warning', bg: 'warning' },
  { label: 'Failed',           value: stats.value.failed_count  || 0,                          icon: 'mdi-close-circle',       color: 'error',   bg: 'error'   },
]);

function statusColor(s) { return { success:'success', pending:'warning', failed:'error' }[s] || 'grey'; }
function statusIcon(s)  { return { success:'mdi-check-circle', pending:'mdi-clock-outline', failed:'mdi-close-circle' }[s] || 'mdi-help'; }

function formatDate(d) {
  if (!d) return '—';
  return new Date(d).toLocaleDateString('en-US', { year:'numeric', month:'short', day:'numeric' });
}
function formatTime(d) {
  if (!d) return '';
  return new Date(d).toLocaleTimeString('en-US', { hour:'2-digit', minute:'2-digit' });
}

function viewDetail(item) { selected.value = item; dialog.value = true; }

let debounceTimer;
function onFilter() {
  clearTimeout(debounceTimer);
  debounceTimer = setTimeout(() => { page.value = 1; load(); }, 350);
}

async function load() {
  loading.value = true;
  try {
    const { data } = await paymentApi.all({
      page: page.value,
      limit,
      status: filterStatus.value || undefined,
      type:   filterType.value   || undefined,
      search: search.value       || undefined,
    });
    payments.value = data.payments;
    total.value    = data.total;
    if (data.stats) stats.value = data.stats;
  } finally { loading.value = false; }
}

function exportCSV() {
  const header = ['Transaction ID','Customer','Email','Type','Subject','Amount','Status','Date'];
  const rows = payments.value.map(p => [
    p.tran_id,
    p.user_name,
    p.user_email,
    p.course_id ? 'Course' : 'Class',
    p.course_title || p.class_title || '',
    Number(p.amount).toFixed(2),
    p.status,
    formatDate(p.created_at),
  ]);
  const csv = [header, ...rows].map(r => r.map(v => `"${v}"`).join(',')).join('\n');
  const blob = new Blob([csv], { type: 'text/csv' });
  const url  = URL.createObjectURL(blob);
  const a    = document.createElement('a');
  a.href = url; a.download = 'payments.csv'; a.click();
  URL.revokeObjectURL(url);
}

onMounted(load);
</script>
