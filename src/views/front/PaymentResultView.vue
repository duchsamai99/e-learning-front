<template>
  <v-container style="max-width:600px;padding-top:120px;padding-bottom:60px" class="text-center">

    <!-- Loading / verifying -->
    <div v-if="loading">
      <v-progress-circular indeterminate color="primary" size="60" />
      <p class="mt-4 text-grey">Verifying your payment...</p>
      <p class="text-caption text-grey">Please wait, do not close this page.</p>
    </div>

    <v-card v-else rounded="xl" elevation="6" class="pa-10">

      <!-- ── SUCCESS ── -->
      <template v-if="status === 'success'">
        <div class="success-icon-wrap mb-5">
          <v-icon icon="mdi-check-circle" color="success" size="72" />
        </div>
        <h1 class="text-h4 font-weight-bold mb-2">Payment Successful!</h1>
        <p class="text-body-1 text-grey mb-6">
          {{ isCourse ? 'You are now enrolled. Start learning right away!' : 'Your registration is confirmed. Check your email for details.' }}
        </p>

        <v-card variant="tonal" color="success" rounded="lg" class="pa-4 mb-6 text-left">
          <div class="d-flex justify-space-between text-body-2 mb-2">
            <span class="text-grey">Transaction ID</span>
            <strong class="font-mono">{{ tranId }}</strong>
          </div>
          <div v-if="payment?.amount" class="d-flex justify-space-between text-body-2">
            <span class="text-grey">Amount Paid</span>
            <strong>${{ Number(payment.amount).toFixed(2) }}</strong>
          </div>
        </v-card>

        <!-- Course success actions -->
        <div v-if="isCourse" class="d-flex justify-center flex-wrap" style="gap:12px">
          <v-btn color="primary" size="large" prepend-icon="mdi-play-circle" rounded="lg" :to="courseLearnUrl">
            Start Learning
          </v-btn>
          <v-btn variant="outlined" rounded="lg" to="/courses">Browse More Courses</v-btn>
        </div>

        <!-- Class success actions -->
        <div v-else class="d-flex justify-center flex-wrap" style="gap:12px">
          <v-btn color="primary" size="large" prepend-icon="mdi-calendar-check" rounded="lg" to="/my-registrations">
            My Registrations
          </v-btn>
          <v-btn variant="outlined" rounded="lg" to="/classes">Browse More Classes</v-btn>
        </div>
      </template>

      <!-- ── FAILED ── -->
      <template v-else>
        <div class="failed-icon-wrap mb-5">
          <v-icon icon="mdi-close-circle" color="error" size="72" />
        </div>
        <h1 class="text-h4 font-weight-bold mb-2">Payment Failed</h1>
        <p class="text-body-1 text-grey mb-6">
          Your payment was not completed. You have not been charged.
        </p>
        <div class="d-flex justify-center flex-wrap" style="gap:12px">
          <v-btn color="primary" prepend-icon="mdi-refresh" rounded="lg" @click="$router.go(-2)">Try Again</v-btn>
          <v-btn variant="outlined" rounded="lg" :to="isCourse ? '/courses' : '/classes'">
            {{ isCourse ? 'Back to Courses' : 'Back to Classes' }}
          </v-btn>
        </div>
      </template>

    </v-card>
  </v-container>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { useRoute } from 'vue-router';
import { paymentApi } from '@/api';

const route   = useRoute();
const loading = ref(true);
const status  = ref('failed');
const payment = ref(null);
const tranId  = route.query.tran_id;
const isCourse = route.query.type === 'course';

const courseLearnUrl = computed(() => {
  if (payment.value?.course_id) return `/courses/${payment.value.course_id}/learn`;
  return '/my-courses';
});

async function triggerWebhook(tranId) {
  try {
    await fetch('/api/payment/webhook', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ tran_id: tranId, status: '0' }),
    });
  } catch {}
}

async function checkStatus(tranId, retries = 5, delayMs = 1200) {
  for (let i = 0; i < retries; i++) {
    try {
      const { data } = await paymentApi.status(tranId);
      if (data.status === 'success') return data;
    } catch {}
    if (i < retries - 1) await new Promise(r => setTimeout(r, delayMs));
  }
  return null;
}

onMounted(async () => {
  if (!tranId) { loading.value = false; return; }

  try {
    const abaStatus = route.query.status;

    // ABA returns status=0 for free/direct success, but credit card popup
    // redirects to continue_success_url WITHOUT status param — treat as success.
    // Always trigger webhook if we land on this page with a tran_id.
    const shouldTrigger = abaStatus === '0' || abaStatus === undefined || abaStatus === null || abaStatus === '';
    if (shouldTrigger) {
      await triggerWebhook(tranId);
    }

    // Poll DB for confirmed status (webhook may take a moment to process)
    const result = await checkStatus(tranId);
    if (result) {
      payment.value = result;
      status.value = 'success';
    } else {
      status.value = 'failed';
    }
  } catch {
    status.value = 'failed';
  } finally {
    loading.value = false;
  }
});
</script>

<style scoped>
.success-icon-wrap {
  width: 100px; height: 100px; border-radius: 50%;
  background: #dcfce7; margin: 0 auto;
  display: flex; align-items: center; justify-content: center;
}
.failed-icon-wrap {
  width: 100px; height: 100px; border-radius: 50%;
  background: #fee2e2; margin: 0 auto;
  display: flex; align-items: center; justify-content: center;
}
.font-mono { font-family: monospace; font-size: .9rem; }
</style>
