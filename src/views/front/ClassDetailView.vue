<template>
  <v-container style="max-width:1100px" class="py-8" v-if="cls">
    <v-row>
      <!-- Main -->
      <v-col cols="12" md="8">
        <v-chip color="deep-purple" variant="tonal" class="mb-3 text-capitalize">{{ cls.level }}</v-chip>
        <h1 class="text-h4 font-weight-bold mb-2">{{ cls.title }}</h1>
        <p class="text-body-1 text-grey-darken-2 mb-4">{{ cls.description }}</p>

        <div class="d-flex flex-wrap mb-6" style="gap:14px">
          <span><v-icon size="18" icon="mdi-account" color="grey" /> {{ cls.instructor_name }}</span>
          <span><v-icon size="18" icon="mdi-tag" color="grey" /> {{ cls.category_name || 'Uncategorized' }}</span>
          <span><v-icon size="18" icon="mdi-map-marker" color="grey" /> {{ cls.location || 'TBD' }}</span>
          <span><v-icon size="18" icon="mdi-account-group" color="grey" /> Max {{ cls.max_students }} students</span>
        </div>

        <!-- Time Slots -->
        <h2 class="text-h6 font-weight-bold mb-4">Available Time Slots</h2>

        <div v-if="!cls.slots?.length" class="text-center pa-8 text-grey">
          <v-icon icon="mdi-calendar-blank" size="48" class="mb-2" />
          <p>No time slots available yet.</p>
        </div>

        <v-card
          v-for="slot in cls.slots"
          :key="slot.id"
          class="mb-3"
          rounded="lg"
          :variant="selectedSlot?.id === slot.id ? 'tonal' : 'outlined'"
          :color="selectedSlot?.id === slot.id ? 'deep-purple' : undefined"
          :style="slot.status === 'full' ? 'opacity:0.6' : 'cursor:pointer'"
          @click="slot.status !== 'full' && (selectedSlot = slot)"
        >
          <v-card-text class="pa-4">
            <div class="d-flex align-center justify-space-between flex-wrap" style="gap:10px">
              <div class="d-flex align-center" style="gap:14px">
                <v-icon icon="mdi-calendar-clock" :color="selectedSlot?.id === slot.id ? 'deep-purple' : 'grey'" size="28" />
                <div>
                  <div class="font-weight-bold">{{ formatDate(slot.start_datetime) }}</div>
                  <div class="text-body-2 text-grey">
                    {{ formatTime(slot.start_datetime) }} – {{ formatTime(slot.end_datetime) }}
                    <span class="ml-2">({{ duration(slot) }})</span>
                  </div>
                </div>
              </div>
              <div class="d-flex align-center" style="gap:10px">
                <v-chip
                  :color="slotColor(slot)"
                  size="small"
                  variant="tonal"
                >
                  <v-icon size="14" start>mdi-account-group</v-icon>
                  {{ slot.registered_count }}/{{ slot.max_students }}
                  {{ slot.status === 'full' ? '(Full)' : 'seats' }}
                </v-chip>
                <v-icon v-if="selectedSlot?.id === slot.id" icon="mdi-check-circle" color="deep-purple" />
              </div>
            </div>
          </v-card-text>
        </v-card>
      </v-col>

      <!-- Sidebar -->
      <v-col cols="12" md="4">
        <v-card elevation="6" rounded="lg" class="sticky-card">
          <v-img
            :src="cls.thumbnail || 'https://picsum.photos/seed/class' + cls.id + '/400/220'"
            height="200" cover
          />
          <v-card-text class="pa-5">
            <div class="text-h4 font-weight-bold text-deep-purple mb-1">
              {{ cls.price > 0 ? '$' + Number(cls.price).toFixed(2) : 'Free' }}
            </div>
            <div class="text-caption text-grey mb-4">per person · includes all materials</div>

            <v-alert v-if="!selectedSlot" type="info" variant="tonal" density="compact" class="mb-4">
              Select a time slot to register
            </v-alert>

            <v-card v-if="selectedSlot" variant="tonal" color="deep-purple" rounded="lg" class="mb-4 pa-3">
              <div class="font-weight-bold text-body-2">Selected Slot</div>
              <div class="text-body-2 mt-1">{{ formatDate(selectedSlot.start_datetime) }}</div>
              <div class="text-body-2 text-grey">{{ formatTime(selectedSlot.start_datetime) }} – {{ formatTime(selectedSlot.end_datetime) }}</div>
            </v-card>

            <v-btn
              v-if="auth.isAuthenticated && selectedSlot"
              block color="deep-purple" size="large" rounded="lg"
              prepend-icon="mdi-credit-card"
              :loading="registering"
              @click="goToPayment"
            >
              Register & Pay
            </v-btn>
            <v-btn
              v-else-if="!auth.isAuthenticated"
              block color="deep-purple" size="large" rounded="lg"
              to="/login"
              prepend-icon="mdi-login"
            >
              Login to Register
            </v-btn>
            <v-btn v-else block color="deep-purple" size="large" rounded="lg" disabled>
              Select a Slot First
            </v-btn>

            <v-divider class="my-4" />

            <div class="text-body-2 font-weight-bold mb-2">What's included:</div>
            <div v-for="item in includes" :key="item" class="d-flex align-center mb-1" style="gap:8px">
              <v-icon icon="mdi-check-circle" size="16" color="success" />
              <span class="text-body-2">{{ item }}</span>
            </div>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>
  </v-container>

  <div v-else class="text-center py-16">
    <v-progress-circular indeterminate color="deep-purple" size="48" />
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { classApi } from '@/api';
import { useAuthStore } from '@/stores/auth';

const route  = useRoute();
const router = useRouter();
const auth   = useAuthStore();
const cls    = ref(null);
const selectedSlot = ref(null);
const registering  = ref(false);

const includes = ['Expert instructor', 'Certificate of attendance', 'Course materials', 'Q&A session', 'Refreshments'];

function formatDate(d) {
  return new Date(d).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
}
function formatTime(d) {
  return new Date(d).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
}
function duration(slot) {
  const mins = Math.round((new Date(slot.end_datetime) - new Date(slot.start_datetime)) / 60000);
  return mins >= 60 ? `${Math.floor(mins / 60)}h ${mins % 60}m` : `${mins}m`;
}
function slotColor(slot) {
  if (slot.status === 'full') return 'error';
  const pct = slot.registered_count / slot.max_students;
  if (pct >= 0.8) return 'warning';
  return 'success';
}

function goToPayment() {
  router.push({
    path: '/payment/checkout',
    query: { class_id: cls.value.id, slot_id: selectedSlot.value.id },
  });
}

onMounted(async () => {
  const { data } = await classApi.get(route.params.id);
  cls.value = data;
});
</script>

<style scoped>
.sticky-card { position: sticky; top: 80px; }
</style>
