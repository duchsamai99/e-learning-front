<template>
  <v-container style="max-width:1100px;padding-top:100px" class="pb-12">

    <div v-if="loading" class="text-center py-16">
      <v-progress-circular indeterminate color="primary" size="48" />
    </div>

    <template v-else-if="course">
      <v-row>

        <!-- ── Left: Order Summary ── -->
        <v-col cols="12" md="5">
          <div class="text-overline text-grey-darken-1 mb-3 font-weight-bold">ORDER SUMMARY</div>

          <v-card variant="outlined" rounded="lg" class="mb-4">
            <v-card-text class="pa-4">
              <div class="d-flex align-start mb-4" style="gap:14px">
                <v-img
                  :src="course.thumbnail || 'https://picsum.photos/seed/' + course.id + '/100/70'"
                  width="100" height="70" rounded="lg" cover class="flex-shrink-0"
                />
                <div>
                  <div class="font-weight-bold text-body-1">{{ course.title }}</div>
                  <div class="text-body-2 text-grey mt-1">{{ course.instructor_name }}</div>
                  <v-chip size="x-small" color="primary" variant="tonal" class="mt-1">Online Course</v-chip>
                </div>
              </div>

              <v-divider class="mb-3" />

              <div class="summary-row"><span>Course</span><span>{{ course.title }}</span></div>
              <div class="summary-row"><span>Level</span><span class="text-capitalize">{{ course.level }}</span></div>
              <div class="summary-row"><span>Lessons</span><span>{{ course.lessons?.length || 0 }} lessons</span></div>
              <div class="summary-row"><span>Access</span><span>Lifetime</span></div>

              <v-divider class="my-3" />

              <div class="summary-row total-row">
                <span>Total</span>
                <span class="text-primary">${{ Number(course.price).toFixed(2) }}</span>
              </div>
            </v-card-text>
          </v-card>

          <!-- What's included -->
          <v-card variant="tonal" color="primary" rounded="lg" class="mb-4">
            <v-card-text class="pa-4">
              <div class="font-weight-bold text-body-2 mb-3">This course includes:</div>
              <div v-for="item in courseIncludes" :key="item.text" class="d-flex align-center mb-2" style="gap:10px">
                <v-icon :icon="item.icon" :color="item.color" size="18" />
                <span class="text-body-2">{{ item.text }}</span>
              </div>
            </v-card-text>
          </v-card>

          <v-card variant="tonal" color="grey-lighten-4" rounded="lg">
            <v-card-text class="pa-4">
              <div class="d-flex align-center mb-2" style="gap:8px">
                <v-icon icon="mdi-shield-check" color="success" size="20" />
                <span class="text-body-2 font-weight-bold">Secured by ABA PayWay</span>
              </div>
              <p class="text-caption text-grey mb-0">Your payment is processed securely via 256-bit SSL encryption.</p>
            </v-card-text>
          </v-card>
        </v-col>

        <!-- ── Right: Payment ── -->
        <v-col cols="12" md="7">
          <div class="d-flex align-center justify-space-between mb-3">
            <div class="text-overline text-grey-darken-1 font-weight-bold">PAYWAY PAYMENT</div>
            <img src="/payment-icons/payway-logo.svg" alt="ABA PayWay" style="height:28px" />
          </div>

          <v-card rounded="lg" elevation="2">
            <v-card-text class="pa-5">
              <p class="text-body-2 mb-1">You are about to enroll in this course via PayWay. Summary:</p>
              <ul class="text-body-2 text-grey mb-4 pl-4" style="line-height:1.9">
                <li>Total amount: <strong class="text-primary">${{ Number(course.price).toFixed(2) }}</strong></li>
                <li>Instant access after payment confirmation.</li>
                <li>30-day money-back guarantee.</li>
              </ul>

              <p class="text-body-2 font-weight-medium mb-3">Choose payment method:</p>

              <v-select
                v-model="currency"
                :items="currencies"
                variant="outlined"
                density="compact"
                style="max-width:160px"
                class="mb-4"
              />

              <!-- Payment methods -->
              <div class="payway-method-list mb-5">
                <div
                  v-for="method in enabledMethods"
                  :key="method.key"
                  class="payway-method-item"
                  :class="{ 'payway-method-item--selected': selectedMethod === method.key }"
                  @click="selectedMethod = method.key"
                >
                  <div class="payway-radio">
                    <div class="payway-radio-dot" v-if="selectedMethod === method.key" />
                  </div>
                  <div class="payway-method-content">
                    <span class="payway-method-name">{{ method.label }}</span>
                    <div class="payway-method-logos">
                      <img v-for="logo in method.logos" :key="logo.alt" :src="logo.src" :alt="logo.alt" />
                    </div>
                  </div>
                </div>
              </div>

              <v-alert v-if="errorMsg" type="error" variant="tonal" density="compact" class="mb-4" closable @click:close="errorMsg=''">
                {{ errorMsg }}
              </v-alert>

              <v-btn
                block color="primary" size="large" rounded="lg"
                :loading="paying" :disabled="!selectedMethod"
                @click="openPayway"
              >
                <v-icon icon="mdi-lock" class="mr-2" size="18" />
                Confirm Payment — ${{ Number(course.price).toFixed(2) }}
              </v-btn>
            </v-card-text>
          </v-card>

          <div class="text-center mt-4">
            <v-btn variant="text" size="small" prepend-icon="mdi-arrow-left" :to="`/courses/${course.id}`">
              Back to Course
            </v-btn>
          </div>
        </v-col>
      </v-row>
    </template>

    <!-- ABA PayWay hidden form -->
    <form id="aba_merchant_request" ref="abaForm" method="POST" target="aba_webservice" style="display:none">
      <input type="hidden" name="req_time" />
      <input type="hidden" name="merchant_id" />
      <input type="hidden" name="api_version" />
      <input type="hidden" name="payment_gate" />
      <input type="hidden" name="tran_id" />
      <input type="hidden" name="amount" />
      <input type="hidden" name="currency" />
      <input type="hidden" name="items" />
      <input type="hidden" name="shipping" />
      <input type="hidden" name="firstname" />
      <input type="hidden" name="lastname" />
      <input type="hidden" name="phone" />
      <input type="hidden" name="email" />
      <input type="hidden" name="return_url" />
      <input type="hidden" name="redirect_url" />
      <input type="hidden" name="skip_success_page" />
      <input type="hidden" name="continue_success_url" />
      <input type="hidden" name="platform" />
      <input type="hidden" name="cancel_url" />
      <input type="hidden" name="payment_option" />
      <input type="hidden" name="hash" />
    </form>

  </v-container>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted, nextTick } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { coursesApi, paymentApi, settingsApi } from '@/api';

const route   = useRoute();
const router  = useRouter();
const course  = ref(null);
const loading = ref(true);
const paying  = ref(false);
const abaForm = ref();
const errorMsg = ref('');
const currency = ref('USD');
const currencies = ['USD', 'KHR'];
const selectedMethod = ref('cards');

const ALL_METHODS = [
  { key:'khqr',   label:'ABA KHQR',          logos:[{ src:'/payment-icons/khqr.svg', alt:'KHQR' }] },
  { key:'cards',  label:'Credit/Debit Card',  logos:[{ src:'/payment-icons/visa.svg', alt:'Visa' },{ src:'/payment-icons/mastercard.svg', alt:'MC' },{ src:'/payment-icons/jcb.svg', alt:'JCB' }] },
  { key:'abapay', label:'ABA Pay',            logos:[{ src:'/payment-icons/abapay.svg', alt:'ABA Pay' }] },
  { key:'wechat', label:'WeChat Pay',         logos:[{ src:'/payment-icons/wechat.svg', alt:'WeChat' }] },
  { key:'alipay', label:'Alipay',             logos:[{ src:'/payment-icons/alipay.svg', alt:'Alipay' }] },
];
const enabledMethods = ref(ALL_METHODS.filter(m => ['cards','khqr','abapay'].includes(m.key)));

const courseIncludes = computed(() => [
  { icon:'mdi-book-open-variant', text:`${course.value?.lessons?.length || 0} lessons`, color:'primary' },
  { icon:'mdi-infinity',          text:'Full lifetime access',          color:'success' },
  { icon:'mdi-certificate-outline', text:'Certificate of completion',  color:'warning' },
  { icon:'mdi-devices',           text:'Access on all devices',         color:'info' },
]);

function getAbaPayway() {
  try { return Function('return typeof AbaPayway !== "undefined" ? AbaPayway : undefined')(); } catch { return undefined; }
}
function waitForAbaPayway(ms = 5000) {
  return new Promise((resolve, reject) => {
    const t = Date.now();
    const timer = setInterval(() => {
      if (typeof getAbaPayway()?.checkout === 'function') { clearInterval(timer); resolve(); return; }
      if (Date.now() - t > ms) { clearInterval(timer); reject(new Error('AbaPayway timeout')); }
    }, 100);
  });
}
function appendCheckoutScript(src) {
  return new Promise((resolve, reject) => {
    if (getAbaPayway()) { resolve(); return; }
    const s = document.createElement('script');
    s.src = src; s.onload = resolve; s.onerror = reject;
    document.body.appendChild(s);
  });
}
async function loadCheckoutScript() {
  if (typeof getAbaPayway()?.checkout === 'function') return;
  document.querySelectorAll('script[src*="payway.com.kh"]').forEach(s => s.remove());
  const sources = ['https://checkout.payway.com.kh/plugins/checkout2-0.js', 'https://checkout-sandbox.payway.com.kh/plugins/checkout2-0.js'];
  let lastErr;
  for (const src of sources) {
    try { await appendCheckoutScript(src); await waitForAbaPayway(); return; } catch (e) { lastErr = e; }
  }
  throw lastErr;
}

function populatePaywayForm(data) {
  const form = abaForm.value;
  form.action = data.payment_url;
  const f = (name, val) => { const el = form.querySelector(`[name="${name}"]`); if (el) el.value = val ?? ''; };
  f('req_time', data.req_time); f('merchant_id', data.merchant_id); f('api_version', data.api_version);
  f('payment_gate', data.payment_gate); f('tran_id', data.tran_id); f('amount', data.amount);
  f('currency', data.currency); f('items', data.items); f('shipping', data.shipping);
  f('firstname', data.firstname); f('lastname', data.lastname); f('phone', data.phone);
  f('email', data.email); f('return_url', data.return_url); f('redirect_url', data.redirect_url);
  f('skip_success_page', data.skip_success_page); f('continue_success_url', data.continue_success_url);
  f('platform', data.platform); f('cancel_url', data.cancel_url); f('payment_option', data.payment_option);
  f('hash', data.hash);
  return form;
}

async function openPayway() {
  paying.value = true;
  errorMsg.value = '';
  try {
    const res = await paymentApi.initiateCourse({ course_id: Number(route.params.id), payment_method: selectedMethod.value });
    const data = res.data;

    if (data.free) { router.push(`/courses/${route.params.id}/learn`); return; }

    await nextTick();
    await new Promise(r => setTimeout(r, 200));
    populatePaywayForm(data);
    await loadCheckoutScript();
    await new Promise(r => setTimeout(r, 200));
    const aba = getAbaPayway();
    if (typeof aba?.checkout === 'function') { paying.value = false; aba.checkout(); return; }
  } catch (err) {
    errorMsg.value = err.response?.data?.message || err.message || 'Payment failed. Please try again.';
  }
  paying.value = false;
}

onMounted(async () => {
  try {
    const [courseRes, methodsRes] = await Promise.all([coursesApi.get(route.params.id), settingsApi.paymentMethods()]);
    course.value = courseRes.data;
    const enabled = methodsRes.data;
    enabledMethods.value = ALL_METHODS.filter(m => enabled[m.key] === true);
    const preferred = ['khqr','cards','abapay'];
    const first = preferred.find(k => enabledMethods.value.some(m => m.key === k));
    if (first) selectedMethod.value = first;
  } finally { loading.value = false; }
});
onUnmounted(() => {
  document.querySelectorAll('script[src*="payway.com.kh"]').forEach(s => s.remove());
});
</script>

<style scoped>
.summary-row { display:flex; justify-content:space-between; font-size:13px; margin-bottom:8px; color:#555; }
.summary-row span:first-child { color:#888; }
.summary-row span:last-child  { font-weight:500; color:#222; }
.total-row span { font-size:16px; font-weight:700 !important; }
.payway-method-list { border:1px solid #ddd; border-radius:8px; overflow:hidden; }
.payway-method-item { display:flex; align-items:center; gap:12px; padding:14px 16px; cursor:pointer; border-bottom:1px solid #eee; background:white; transition:background .15s; user-select:none; }
.payway-method-item:last-child { border-bottom:none; }
.payway-method-item:hover { background:#f9f9f9; }
.payway-method-item--selected { background:#f0f7ff; }
.payway-radio { width:18px; height:18px; border-radius:50%; border:2px solid #888; display:flex; align-items:center; justify-content:center; flex-shrink:0; transition:border-color .15s; }
.payway-method-item--selected .payway-radio { border-color:#1976D2; }
.payway-radio-dot { width:9px; height:9px; border-radius:50%; background:#1976D2; }
.payway-method-content { display:flex; align-items:center; justify-content:space-between; flex:1; gap:12px; }
.payway-method-name { font-size:14px; font-weight:500; color:#333; }
.payway-method-logos { display:flex; align-items:center; gap:6px; }
.payway-method-logos img { width:65px; height:26px; object-fit:contain; border-radius:3px; }
</style>
