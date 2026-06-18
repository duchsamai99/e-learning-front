<template>
  <v-container style="max-width:1100px;padding-top:100px" class="pb-12">

    <div v-if="loading" class="text-center py-16">
      <v-progress-circular indeterminate color="deep-purple" size="48" />
    </div>

    <template v-else-if="cls && slot">
      <v-row>

        <!-- ── Left: Order Summary ── -->
        <v-col cols="12" md="5">
          <h2 class="text-overline text-grey-darken-1 mb-3 font-weight-bold">ORDER SUMMARY</h2>

          <v-card variant="outlined" rounded="lg" class="mb-4">
            <v-card-text class="pa-4">
              <div class="d-flex align-start mb-4" style="gap:14px">
                <v-img
                  :src="cls.thumbnail || 'https://picsum.photos/seed/cls' + cls.id + '/100/70'"
                  width="100" height="70" rounded="lg" cover class="flex-shrink-0"
                />
                <div>
                  <div class="font-weight-bold text-body-1">{{ cls.title }}</div>
                  <div class="text-body-2 text-grey mt-1">{{ cls.instructor_name }}</div>
                  <v-chip size="x-small" color="deep-purple" variant="tonal" class="mt-1">In-Person</v-chip>
                </div>
              </div>

              <v-divider class="mb-3" />

              <div class="summary-row"><span>Date</span><span>{{ formatDate(slot.start_datetime) }}</span></div>
              <div class="summary-row"><span>Time</span><span>{{ formatTime(slot.start_datetime) }} – {{ formatTime(slot.end_datetime) }}</span></div>
              <div class="summary-row"><span>Location</span><span>{{ cls.location || 'TBD' }}</span></div>
              <div class="summary-row"><span>Seats left</span><span>{{ slot.max_students - slot.registered_count }}</span></div>

              <v-divider class="my-3" />

              <div class="summary-row total-row">
                <span>Total</span>
                <span class="text-deep-purple">{{ cls.price > 0 ? '$' + Number(cls.price).toFixed(2) : 'Free' }}</span>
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

        <!-- ── Right: PayWay Payment ── -->
        <v-col cols="12" md="7">
          <div class="d-flex align-center justify-space-between mb-3">
            <h2 class="text-overline text-grey-darken-1 font-weight-bold">PAYWAY PAYMENT</h2>
            <img src="/payment-icons/payway-logo.svg" alt="ABA PayWay" style="height:28px" />
          </div>

          <v-card rounded="lg" elevation="2">
            <v-card-text class="pa-5">
              <p class="text-body-2 mb-1">You have chosen to pay by PayWay. Here is a short summary:</p>
              <ul class="text-body-2 text-grey mb-4 pl-4" style="line-height:1.9">
                <li>The total amount of your order is <strong class="text-deep-purple">${{ Number(cls.price).toFixed(2) }}</strong> (tax incl.)</li>
                <li>We allow several currencies to be sent via PayWay.</li>
              </ul>

              <p class="text-body-2 font-weight-medium mb-3">Choose one of the following:</p>

              <!-- Currency selector -->
              <v-select
                v-model="currency"
                :items="currencies"
                variant="outlined"
                density="compact"
                style="max-width:160px"
                class="mb-4"
              />

              <p class="text-body-2 text-grey mb-1">- PayWay account information will be displayed on the next screen.</p>
              <p class="text-body-2 text-grey mb-4">- Please choose your payway and confirm your order.</p>

              <!-- Payment methods (radio style like ABA docs) -->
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
                      <img
                        v-for="logo in method.logos"
                        :key="logo.alt"
                        :src="logo.src"
                        :alt="logo.alt"
                      />
                    </div>
                  </div>
                </div>
              </div>

              <!-- Other payment methods collapsed -->
              <div class="other-methods mb-5">
                <span class="text-body-2 text-grey" style="cursor:pointer">
                  <v-icon size="16" icon="mdi-chevron-left" />
                  Other payment methods
                </span>
              </div>

              <v-alert v-if="errorMsg" type="error" variant="tonal" density="compact" class="mb-4" closable @click:close="errorMsg=''">
                {{ errorMsg }}
              </v-alert>

              <v-btn
                block
                color="deep-purple"
                size="large"
                rounded="lg"
                :loading="paying"
                :disabled="!selectedMethod"
                @click="openPayway"
              >
                I confirm my order &nbsp;›
              </v-btn>
            </v-card-text>
          </v-card>

          <div class="text-center mt-4">
            <v-btn variant="text" size="small" prepend-icon="mdi-arrow-left" :to="`/classes/${cls.id}`">
              Back to Class
            </v-btn>
          </div>
        </v-col>
      </v-row>
    </template>

    <!-- ── ABA PayWay hidden form ── -->
    <form id="aba_merchant_request" ref="abaForm" method="POST" target="aba_webservice" style="display:none">
      <input type="hidden" name="req_time"              />
      <input type="hidden" name="merchant_id"           />
      <input type="hidden" name="api_version"           />
      <input type="hidden" name="payment_gate"          />
      <input type="hidden" name="tran_id"               />
      <input type="hidden" name="amount"                />
      <input type="hidden" name="currency"              />
      <input type="hidden" name="items"                 />
      <input type="hidden" name="shipping"              />
      <input type="hidden" name="firstname"             />
      <input type="hidden" name="lastname"              />
      <input type="hidden" name="phone"                 />
      <input type="hidden" name="email"                 />
      <input type="hidden" name="return_url"            />
      <input type="hidden" name="redirect_url"          />
      <input type="hidden" name="skip_success_page"     />
      <input type="hidden" name="continue_success_url"  />
      <input type="hidden" name="platform"              />
      <input type="hidden" name="cancel_url"            />
      <input type="hidden" name="payment_option"        />
      <input type="hidden" name="hash"                  />
    </form>

  </v-container>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted, nextTick } from 'vue';
import { useRoute } from 'vue-router';
import { classApi, paymentApi, settingsApi } from '@/api';

const route      = useRoute();
const cls        = ref(null);
const slot       = ref(null);
const loading    = ref(true);
const paying     = ref(false);
const payData    = ref(null);
const abaForm    = ref();
const errorMsg   = ref('');
const currency   = ref('USD');
const currencies = ['USD', 'KHR'];
const selectedMethod = ref('cards');

// payment_option is now computed server-side and returned in payData

const ALL_METHODS = [
  {
    key:   'khqr',
    label: 'ABA KHQR',
    logos: [
      { src: '/payment-icons/khqr.svg', alt: 'KHQR' },
    ],
  },
  {
    key:   'cards',
    label: 'Credit/Debit Card',
    logos: [
      { src: '/payment-icons/visa.svg',       alt: 'Visa' },
      { src: '/payment-icons/mastercard.svg', alt: 'Mastercard' },
      { src: '/payment-icons/jcb.svg',        alt: 'JCB' },
    ],
  },
  {
    key:   'abapay',
    label: 'ABA Pay',
    logos: [
      { src: '/payment-icons/abapay.svg', alt: 'ABA Pay' },
    ],
  },
  {
    key:   'wechat',
    label: 'WeChat Pay',
    logos: [
      { src: '/payment-icons/wechat.svg', alt: 'WeChat' },
    ],
  },
  {
    key:   'alipay',
    label: 'Alipay',
    logos: [
      { src: '/payment-icons/alipay.svg', alt: 'Alipay' },
    ],
  },
];

const enabledMethods = ref(ALL_METHODS.filter(m => ['cards', 'khqr', 'abapay'].includes(m.key)));

function formatDate(d) {
  return new Date(d).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
}
function formatTime(d) {
  return new Date(d).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
}

// Load ABA PayWay checkout.js dynamically
function getAbaPayway() {
  try {
    return Function('return typeof AbaPayway !== "undefined" ? AbaPayway : undefined')();
  } catch (e) {
    return undefined;
  }
}

function waitForAbaPayway(timeoutMs = 5000) {
  return new Promise((resolve, reject) => {
    const started = Date.now();
    const timer = window.setInterval(() => {
      if (typeof getAbaPayway()?.checkout === 'function') {
        window.clearInterval(timer);
        resolve();
        return;
      }

      if (Date.now() - started > timeoutMs) {
        window.clearInterval(timer);
        reject(new Error('AbaPayway checkout plugin did not initialize'));
      }
    }, 100);
  });
}

function appendCheckoutScript(src) {
  return new Promise((resolve, reject) => {
    // Already loaded
    if (getAbaPayway()) { resolve(); return; }

    const script = document.createElement('script');
    script.src = src;
    script.onload  = resolve;
    script.onerror = reject;
    document.body.appendChild(script);
  });
}

async function loadCheckoutScript() {
  if (typeof getAbaPayway()?.checkout === 'function') return;

  document
    .querySelectorAll('script[src*="payway.com.kh/checkout.js"], script[src*="payway.com.kh/plugins/checkout2-0.js"]')
    .forEach(s => s.remove());

  const sources = [
    'https://checkout.payway.com.kh/plugins/checkout2-0.js',
    'https://checkout-sandbox.payway.com.kh/plugins/checkout2-0.js',
  ];

  let lastError;
  for (const src of sources) {
    try {
      await appendCheckoutScript(src);
      await waitForAbaPayway();
      return;
    } catch (err) {
      lastError = err;
    }
  }

  throw lastError || new Error('PayWay checkout plugin could not load');
}

function populatePaywayForm(data) {
  const form = abaForm.value;
  form.action = data.payment_url;

  const f = (name, val) => {
    const el = form.querySelector(`[name="${name}"]`);
    if (el) el.value = val ?? '';
  };

  f('req_time',             data.req_time);
  f('merchant_id',          data.merchant_id);
  f('api_version',          data.api_version);
  f('payment_gate',         data.payment_gate);
  f('tran_id',              data.tran_id);
  f('amount',               data.amount);
  f('currency',             data.currency);
  f('items',                data.items);
  f('shipping',             data.shipping);
  f('firstname',            data.firstname);
  f('lastname',             data.lastname);
  f('phone',                data.phone);
  f('email',                data.email);
  f('return_url',           data.return_url);
  f('redirect_url',         data.redirect_url);
  f('skip_success_page',    data.skip_success_page);
  f('continue_success_url', data.continue_success_url);
  f('platform',             data.platform);
  f('cancel_url',           data.cancel_url);
  f('payment_option',       data.payment_option);
  f('hash',                 data.hash);

  return form;
}

async function openPayway() {
  paying.value = true;
  errorMsg.value = '';

  // Step 1: Initiate payment on backend
  let data;
  try {
    const res = await paymentApi.initiate({
      class_id:       Number(route.query.class_id),
      slot_id:        Number(route.query.slot_id),
      payment_method: selectedMethod.value,
    });
    data = res.data;
  } catch (err) {
    errorMsg.value = err.response?.data?.message || 'Payment initiation failed. Please try again.';
    paying.value = false;
    return;
  }

  payData.value = data;

  // Free class — auto-confirm
  if (Number(data.amount) === 0) {
    window.location.href = `/payment/result?tran_id=${data.tran_id}&status=0`;
    return;
  }

  // Step 2: Wait for Vue to flush DOM updates (form fields must be populated)
  await nextTick();
  await new Promise(r => setTimeout(r, 200));
  populatePaywayForm(data);

  // Step 3: Load ABA checkout.js → shows popup (card form / KHQR / ABA Pay)
  let checkoutError;
  try {
    await loadCheckoutScript();
    // Give SDK a moment to initialise
    await new Promise(r => setTimeout(r, 200));

    const abaPayway = getAbaPayway();
    if (typeof abaPayway?.checkout === 'function') {
      paying.value = false;
      abaPayway.checkout();
      return;
    }
  } catch (e) {
    checkoutError = e;
    console.warn('ABA checkout.js not available, using redirect fallback:', e);
  }

  errorMsg.value = `PayWay checkout popup could not load: ${checkoutError?.message || 'plugin unavailable'}. Please refresh and try again.`;
  paying.value = false;
}

onMounted(async () => {
  try {
    const classId = route.query.class_id;
    const slotId  = route.query.slot_id;
    const [clsRes, slotsRes, methodsRes] = await Promise.all([
      classApi.get(classId),
      classApi.slots(classId),
      settingsApi.paymentMethods(),
    ]);
    cls.value  = clsRes.data;
    slot.value = slotsRes.data.find(s => s.id === Number(slotId));

    const enabled = methodsRes.data;
    enabledMethods.value = ALL_METHODS.filter(m => enabled[m.key] === true);
    // Default: KHQR first (as per ABA docs convention), then cards
    const preferred = ['khqr', 'cards', 'abapay'];
    const first = preferred.find(k => enabledMethods.value.some(m => m.key === k));
    if (first) selectedMethod.value = first;
  } finally {
    loading.value = false;
  }
});

onUnmounted(() => {
  // Clean up checkout.js script to prevent duplicate loads
  document
    .querySelectorAll('script[src*="payway.com.kh/checkout.js"], script[src*="payway.com.kh/plugins/checkout2-0.js"]')
    .forEach(s => s.remove());
});
</script>

<style scoped>
/* Order summary rows */
.summary-row {
  display: flex;
  justify-content: space-between;
  font-size: 13px;
  margin-bottom: 8px;
  color: #555;
}
.summary-row span:first-child { color: #888; }
.summary-row span:last-child  { font-weight: 500; color: #222; }
.total-row span { font-size: 16px; font-weight: 700 !important; }

/* PayWay method list — matches ABA PayWay UI */
.payway-method-list {
  border: 1px solid #ddd;
  border-radius: 8px;
  overflow: hidden;
}

.payway-method-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 14px 16px;
  cursor: pointer;
  border-bottom: 1px solid #eee;
  background: white;
  transition: background 0.15s;
  user-select: none;
}
.payway-method-item:last-child { border-bottom: none; }
.payway-method-item:hover { background: #f9f9f9; }
.payway-method-item--selected { background: #f0f7ff; }

/* Custom radio button */
.payway-radio {
  width: 18px;
  height: 18px;
  border-radius: 50%;
  border: 2px solid #888;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  transition: border-color 0.15s;
}
.payway-method-item--selected .payway-radio {
  border-color: #1976D2;
}
.payway-radio-dot {
  width: 9px;
  height: 9px;
  border-radius: 50%;
  background: #1976D2;
}

/* Method content */
.payway-method-content {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex: 1;
  gap: 12px;
}
.payway-method-name {
  font-size: 14px;
  font-weight: 500;
  color: #333;
}
.payway-method-logos {
  display: flex;
  align-items: center;
  gap: 6px;
}
.payway-method-logos img {
  width: 65px;
  height: 26px;
  object-fit: contain;
  border-radius: 3px;
}

.other-methods {
  padding: 8px 0;
  border-top: 1px solid #eee;
}
</style>
