<template>
  <div>
    <h1 class="text-h5 font-weight-bold mb-6">Settings</h1>

    <v-tabs v-model="tab" color="primary" class="mb-6">
      <v-tab value="payway" prepend-icon="mdi-credit-card-outline">ABA PayWay</v-tab>
      <v-tab value="general" prepend-icon="mdi-cog-outline">General</v-tab>
    </v-tabs>

    <div v-if="loading" class="text-center pa-12">
      <v-progress-circular indeterminate color="primary" />
    </div>

    <v-window v-else v-model="tab">

      <!-- ── ABA PayWay Tab ── -->
      <v-window-item value="payway">
        <v-row>
          <v-col cols="12" md="8">
            <v-card rounded="lg">
              <v-card-title class="pa-5 pb-2 d-flex align-center" style="gap:10px">
                <v-avatar color="deep-purple" size="40">
                  <v-icon icon="mdi-credit-card" color="white" />
                </v-avatar>
                <div>
                  <div class="text-body-1 font-weight-bold">ABA PayWay Configuration</div>
                  <div class="text-caption text-grey">Configure your payment gateway credentials</div>
                </div>
              </v-card-title>
              <v-divider />
              <v-card-text class="pa-5">

                <!-- Mode toggle -->
                <v-card variant="tonal" :color="payway.payway_sandbox === '1' ? 'warning' : 'success'" rounded="lg" class="mb-5 pa-4">
                  <div class="d-flex align-center justify-space-between flex-wrap" style="gap:12px">
                    <div>
                      <div class="font-weight-bold">
                        <v-icon :icon="payway.payway_sandbox === '1' ? 'mdi-test-tube' : 'mdi-shield-check'" class="mr-1" />
                        {{ payway.payway_sandbox === '1' ? 'Sandbox Mode (Testing)' : 'Live Mode (Production)' }}
                      </div>
                      <div class="text-body-2 mt-1">
                        {{ payway.payway_sandbox === '1'
                          ? 'Payments are simulated. No real money is charged.'
                          : 'Real payments are being processed.' }}
                      </div>
                    </div>
                    <v-switch
                      v-model="sandboxMode"
                      color="warning"
                      hide-details
                      :label="sandboxMode ? 'Sandbox' : 'Live'"
                      @update:model-value="v => payway.payway_sandbox = v ? '1' : '0'"
                    />
                  </div>
                </v-card>

                <v-form ref="paywayFormRef">
                  <v-text-field
                    v-model="payway.payway_merchant_id"
                    label="Merchant ID"
                    variant="outlined"
                    prepend-inner-icon="mdi-identifier"
                    :rules="[r => !!r || 'Required']"
                    hint="Provided by ABA Bank"
                    persistent-hint
                    class="mb-4"
                  />
                  <v-text-field
                    v-model="payway.payway_api_key"
                    label="API Key"
                    variant="outlined"
                    prepend-inner-icon="mdi-key"
                    :type="showKey ? 'text' : 'password'"
                    :append-inner-icon="showKey ? 'mdi-eye-off' : 'mdi-eye'"
                    @click:append-inner="showKey = !showKey"
                    :rules="[r => !!r || 'Required']"
                    hint="Secret API key from ABA PayWay portal"
                    persistent-hint
                    class="mb-4"
                  />
                  <v-select
                    v-model="payway.payway_currency"
                    label="Currency"
                    :items="[{ title: 'US Dollar (USD)', value: 'USD' }, { title: 'Khmer Riel (KHR)', value: 'KHR' }]"
                    variant="outlined"
                    prepend-inner-icon="mdi-currency-usd"
                    class="mb-4"
                  />

                  <v-divider class="mb-4" />

                  <!-- ── Payment Methods ── -->
                  <div class="text-body-2 font-weight-bold mb-1 text-grey-darken-2">
                    Accepted Payment Methods
                  </div>
                  <p class="text-caption text-grey mb-3">
                    Select which payment methods customers can use at checkout
                  </p>

                  <v-row class="mb-2">
                    <v-col
                      v-for="method in paymentMethods"
                      :key="method.key"
                      cols="12" sm="6"
                    >
                      <v-card
                        :variant="payway[method.key] === '1' ? 'tonal' : 'outlined'"
                        :color="payway[method.key] === '1' ? method.color : undefined"
                        rounded="lg"
                        class="pa-3"
                        style="cursor:pointer; user-select:none"
                        @click="payway[method.key] = payway[method.key] === '1' ? '0' : '1'"
                      >
                        <div class="d-flex align-center justify-space-between">
                          <div class="d-flex align-center" style="gap:10px">
                            <div class="d-flex align-center" style="gap:5px; min-width:70px">
                              <img
                                v-for="logo in method.logos"
                                :key="logo.src"
                                :src="logo.src"
                                :alt="logo.alt"
                                :style="`height:${logo.h}; width:${logo.w}; object-fit:contain; border-radius:3px; opacity:${payway[method.key] === '1' ? 1 : 0.35}`"
                              />
                            </div>
                            <div>
                              <div class="text-body-2 font-weight-bold">{{ method.label }}</div>
                              <div class="text-caption text-grey">{{ method.desc }}</div>
                            </div>
                          </div>
                          <v-icon
                            :icon="payway[method.key] === '1' ? 'mdi-check-circle' : 'mdi-circle-outline'"
                            :color="payway[method.key] === '1' ? method.color : 'grey-lighten-1'"
                            size="22"
                          />
                        </div>
                      </v-card>
                    </v-col>
                  </v-row>

                  <v-divider class="mb-4" />
                  <div class="text-body-2 font-weight-bold mb-3 text-grey-darken-2">Sandbox URLs</div>

                  <v-text-field
                    v-model="payway.payway_sandbox_url"
                    label="Sandbox Payment URL"
                    variant="outlined"
                    prepend-inner-icon="mdi-link"
                    class="mb-3"
                  />
                  <v-text-field
                    v-model="payway.payway_live_url"
                    label="Live Payment URL"
                    variant="outlined"
                    prepend-inner-icon="mdi-link"
                    class="mb-4"
                  />

                  <v-divider class="mb-4" />
                  <div class="text-body-2 font-weight-bold mb-3 text-grey-darken-2">Redirect URLs</div>

                  <v-text-field
                    v-model="payway.payway_return_url"
                    label="Return URL (after payment)"
                    variant="outlined"
                    prepend-inner-icon="mdi-arrow-u-left-top"
                    hint="e.g. https://yourdomain.com/payment/result"
                    persistent-hint
                    class="mb-3"
                  />
                  <v-text-field
                    v-model="payway.payway_cancel_url"
                    label="Cancel URL"
                    variant="outlined"
                    prepend-inner-icon="mdi-close-circle-outline"
                    hint="e.g. https://yourdomain.com/payment/cancel"
                    persistent-hint
                    class="mb-4"
                  />
                </v-form>

                <v-btn color="primary" :loading="savingPayway" prepend-icon="mdi-content-save" @click="savePayway">
                  Save PayWay Settings
                </v-btn>
              </v-card-text>
            </v-card>
          </v-col>

          <!-- Info card -->
          <v-col cols="12" md="4">
            <v-card rounded="lg" variant="outlined" class="mb-4">
              <v-card-title class="text-body-1 font-weight-bold pa-4 pb-2">
                <v-icon icon="mdi-information" color="info" class="mr-1" />
                How to get credentials
              </v-card-title>
              <v-card-text class="text-body-2 text-grey-darken-1">
                <ol class="pl-4" style="line-height:1.9">
                  <li>Sign up at <a href="https://www.payway.com.kh" target="_blank" class="text-primary">payway.com.kh</a></li>
                  <li>Go to <strong>Merchant Portal → API</strong></li>
                  <li>Copy your <strong>Merchant ID</strong> and <strong>API Key</strong></li>
                  <li>Use sandbox credentials for testing</li>
                </ol>
              </v-card-text>
            </v-card>

            <v-card rounded="lg" variant="outlined" class="mb-4">
              <v-card-title class="text-body-1 font-weight-bold pa-4 pb-2">
                <v-icon icon="mdi-test-tube" color="warning" class="mr-1" />
                Test Card (Sandbox)
              </v-card-title>
              <v-card-text>
                <div class="text-body-2 mb-1"><strong>Card:</strong> 4111 1111 1111 1111</div>
                <div class="text-body-2 mb-1"><strong>Expiry:</strong> Any future date</div>
                <div class="text-body-2 mb-1"><strong>CVV:</strong> Any 3 digits</div>
                <div class="text-body-2"><strong>Name:</strong> Any name</div>
              </v-card-text>
            </v-card>

            <!-- Connection test -->
            <v-card rounded="lg" variant="outlined">
              <v-card-title class="text-body-1 font-weight-bold pa-4 pb-2">
                <v-icon icon="mdi-wifi" color="success" class="mr-1" />
                Connection Status
              </v-card-title>
              <v-card-text>
                <v-chip
                  :color="payway.payway_merchant_id && payway.payway_api_key ? 'success' : 'error'"
                  :prepend-icon="payway.payway_merchant_id && payway.payway_api_key ? 'mdi-check-circle' : 'mdi-alert-circle'"
                  variant="tonal"
                >
                  {{ payway.payway_merchant_id && payway.payway_api_key ? 'Credentials configured' : 'Not configured' }}
                </v-chip>
                <div class="text-caption text-grey mt-2">
                  Mode: <strong>{{ payway.payway_sandbox === '1' ? 'Sandbox' : 'Live' }}</strong>
                </div>
              </v-card-text>
            </v-card>
          </v-col>
        </v-row>
      </v-window-item>

      <!-- ── General Tab ── -->
      <v-window-item value="general">
        <v-col cols="12" md="7" class="pa-0">
          <v-card rounded="lg">
            <v-card-title class="pa-5 pb-2 d-flex align-center" style="gap:10px">
              <v-avatar color="primary" size="40">
                <v-icon icon="mdi-cog" color="white" />
              </v-avatar>
              <div>
                <div class="text-body-1 font-weight-bold">General Settings</div>
                <div class="text-caption text-grey">Site-wide configuration</div>
              </div>
            </v-card-title>
            <v-divider />
            <v-card-text class="pa-5">

              <!-- Logo Upload -->
              <div class="text-body-2 font-weight-bold mb-2 text-grey-darken-2">Site Logo</div>
              <div class="logo-upload-area mb-5">
                <div class="logo-preview">
                  <img v-if="general.site_logo" :src="general.site_logo" alt="Site Logo" class="logo-img" />
                  <div v-else class="logo-placeholder">
                    <v-icon icon="mdi-image-outline" size="36" color="grey-lighten-1" />
                    <span>No logo uploaded</span>
                  </div>
                </div>
                <div class="logo-actions">
                  <p class="text-caption text-grey mb-3">
                    Recommended: PNG or SVG with transparent background.<br />Max size: 2MB.
                  </p>
                  <v-btn
                    color="primary"
                    variant="tonal"
                    prepend-icon="mdi-upload"
                    :loading="uploadingLogo"
                    @click="$refs.logoInput.click()"
                  >
                    {{ general.site_logo ? 'Change Logo' : 'Upload Logo' }}
                  </v-btn>
                  <v-btn
                    v-if="general.site_logo"
                    color="error"
                    variant="text"
                    prepend-icon="mdi-delete"
                    class="ml-2"
                    @click="removeLogo"
                  >
                    Remove
                  </v-btn>
                  <input ref="logoInput" type="file" accept="image/*" class="d-none" @change="uploadLogo" />
                </div>
              </div>

              <v-divider class="mb-5" />

              <div class="text-body-2 font-weight-bold mb-2 text-grey-darken-2">Homepage Banner Video</div>
              <div class="banner-video-upload mb-5">
                <video
                  v-if="general.hero_video"
                  :key="general.hero_video"
                  :src="general.hero_video"
                  class="banner-video-preview"
                  muted
                  controls
                />
                <div v-else class="banner-video-placeholder">
                  <v-icon icon="mdi-video-outline" size="40" color="grey-lighten-1" />
                  <span>No banner video selected</span>
                </div>
                <div class="logo-actions">
                  <p class="text-caption text-grey mb-3">
                    Upload an MP4, WebM, OGG, MOV, AVI, or MKV file. Max size: 500MB.
                  </p>
                  <v-btn
                    color="primary"
                    variant="tonal"
                    prepend-icon="mdi-video-plus"
                    :loading="uploadingBannerVideo"
                    @click="$refs.bannerVideoInput.click()"
                  >
                    {{ general.hero_video ? 'Change Banner Video' : 'Upload Banner Video' }}
                  </v-btn>
                  <v-btn
                    v-if="general.hero_video"
                    color="error"
                    variant="text"
                    prepend-icon="mdi-delete"
                    class="mt-1"
                    @click="removeBannerVideo"
                  >
                    Use Default Video
                  </v-btn>
                  <input ref="bannerVideoInput" type="file" accept="video/*,.mkv,.avi" class="d-none" @change="uploadBannerVideo" />
                </div>
              </div>

              <v-divider class="mb-5" />

              <v-form ref="generalFormRef">
                <v-text-field
                  v-model="general.site_name"
                  label="Site Name"
                  variant="outlined"
                  prepend-inner-icon="mdi-web"
                  class="mb-4"
                />
                <v-text-field
                  v-model="general.site_email"
                  label="Admin Email"
                  type="email"
                  variant="outlined"
                  prepend-inner-icon="mdi-email"
                  class="mb-4"
                />
              </v-form>
              <v-btn color="primary" :loading="savingGeneral" prepend-icon="mdi-content-save" @click="saveGeneral">
                Save General Settings
              </v-btn>
            </v-card-text>
          </v-card>
        </v-col>
      </v-window-item>

    </v-window>

    <v-snackbar v-model="snackbar.show" :color="snackbar.color" timeout="3000" location="top">
      {{ snackbar.text }}
    </v-snackbar>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { settingsApi, uploadApi } from '@/api';
import api from '@/api/axios';

const tab          = ref('payway');
const loading      = ref(true);
const showKey      = ref(false);
const savingPayway  = ref(false);
const savingGeneral = ref(false);
const paywayFormRef = ref();
const snackbar     = ref({ show: false, text: '', color: 'success' });

const paymentMethods = [
  {
    key:   'payway_method_cards',
    label: 'Credit / Debit Card',
    desc:  'VISA, Mastercard, JCB',
    logos: [
      { src: '/payment-icons/visa.svg',       alt: 'Visa',       h: '16px', w: 'auto' },
      { src: '/payment-icons/mastercard.svg', alt: 'Mastercard', h: '22px', w: 'auto' },
      { src: '/payment-icons/jcb.svg',        alt: 'JCB',        h: '18px', w: 'auto' },
    ],
  },
  {
    key:   'payway_method_khqr',
    label: 'KHQR',
    desc:  'Any Cambodian banking app',
    logos: [
      { src: '/payment-icons/khqr.svg', alt: 'KHQR', h: '26px', w: 'auto' },
    ],
  },
  {
    key:   'payway_method_abapay',
    label: 'ABA Pay',
    desc:  'ABA Mobile app',
    logos: [
      { src: '/payment-icons/abapay.svg', alt: 'ABA Pay', h: '24px', w: 'auto' },
    ],
  },
  {
    key:   'payway_method_wechat',
    label: 'WeChat Pay',
    desc:  'WeChat wallet',
    logos: [
      { src: '/payment-icons/wechat.svg', alt: 'WeChat', h: '24px', w: 'auto' },
    ],
  },
  {
    key:   'payway_method_alipay',
    label: 'Alipay',
    desc:  'Alipay wallet',
    logos: [
      { src: '/payment-icons/alipay.svg', alt: 'Alipay', h: '24px', w: 'auto' },
    ],
  },
];

const payway  = ref({
  payway_merchant_id:     '',
  payway_api_key:         '',
  payway_sandbox:         '1',
  payway_sandbox_url:     '',
  payway_live_url:        '',
  payway_currency:        'USD',
  payway_return_url:      '',
  payway_cancel_url:      '',
  payway_method_cards:    '1',
  payway_method_khqr:     '1',
  payway_method_abapay:   '1',
  payway_method_wechat:   '0',
  payway_method_alipay:   '0',
});

const general = ref({
  site_name:  '',
  site_email: '',
  site_logo:  '',
  hero_video: '',
});
const uploadingLogo = ref(false);
const uploadingBannerVideo = ref(false);
const logoInput = ref();
const bannerVideoInput = ref();

const sandboxMode = computed({
  get: () => payway.value.payway_sandbox === '1',
  set: v  => { payway.value.payway_sandbox = v ? '1' : '0'; },
});

function notify(text, color = 'success') { snackbar.value = { show: true, text, color }; }

async function savePayway() {
  const { valid } = await paywayFormRef.value.validate();
  if (!valid) return;
  savingPayway.value = true;
  try {
    await settingsApi.update(payway.value);
    notify('PayWay settings saved!');
  } catch { notify('Failed to save', 'error'); }
  finally { savingPayway.value = false; }
}

async function uploadLogo(e) {
  const file = e.target.files[0];
  if (!file) return;
  uploadingLogo.value = true;
  try {
    const form = new FormData();
    form.append('logo', file);
    const { data } = await api.post('/upload/logo', form, { headers: { 'Content-Type': 'multipart/form-data' } });
    general.value.site_logo = data.url;
    notify('Logo uploaded successfully!');
  } catch { notify('Failed to upload logo', 'error'); }
  finally { uploadingLogo.value = false; logoInput.value.value = ''; }
}

async function removeLogo() {
  try {
    await settingsApi.update({ site_logo: '' });
    general.value.site_logo = '';
    notify('Logo removed');
  } catch { notify('Failed to remove logo', 'error'); }
}

async function uploadBannerVideo(e) {
  const file = e.target.files[0];
  if (!file) return;
  uploadingBannerVideo.value = true;
  try {
    const { data } = await uploadApi.video(file);
    general.value.hero_video = data.url;
    await settingsApi.update({ hero_video: data.url });
    notify('Banner video updated successfully!');
  } catch (err) {
    notify(err.response?.data?.message || 'Failed to upload banner video', 'error');
  } finally {
    uploadingBannerVideo.value = false;
    bannerVideoInput.value.value = '';
  }
}

async function removeBannerVideo() {
  try {
    await settingsApi.update({ hero_video: '' });
    general.value.hero_video = '';
    notify('Default banner video restored');
  } catch { notify('Failed to reset banner video', 'error'); }
}

async function saveGeneral() {
  savingGeneral.value = true;
  try {
    await settingsApi.update(general.value);
    notify('General settings saved!');
  } catch { notify('Failed to save', 'error'); }
  finally { savingGeneral.value = false; }
}

onMounted(async () => {
  try {
    const { data } = await settingsApi.get();
    if (data.payway)  Object.assign(payway.value, data.payway);
    if (data.general) Object.assign(general.value, data.general);
  } finally { loading.value = false; }
});
</script>

<style scoped>
.logo-upload-area { display: flex; align-items: center; gap: 24px; }
.logo-preview {
  width: 140px; height: 80px; border: 2px dashed #e2e8f0; border-radius: 12px;
  display: flex; align-items: center; justify-content: center; background: #f8faff; flex-shrink: 0;
}
.logo-img { max-width: 130px; max-height: 70px; object-fit: contain; border-radius: 6px; }
.logo-placeholder { display: flex; flex-direction: column; align-items: center; gap: 4px; color: #94a3b8; font-size: .75rem; }
.logo-actions { display: flex; flex-direction: column; }
.banner-video-upload { display: flex; align-items: center; gap: 24px; }
.banner-video-preview, .banner-video-placeholder {
  width: 240px; height: 135px; border-radius: 12px; background: #0f172a; flex-shrink: 0;
}
.banner-video-preview { object-fit: cover; }
.banner-video-placeholder {
  border: 2px dashed #e2e8f0; background: #f8faff; color: #94a3b8;
  display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 4px; font-size: .75rem;
}
@media (max-width: 600px) {
  .logo-upload-area, .banner-video-upload { align-items: stretch; flex-direction: column; }
  .banner-video-preview, .banner-video-placeholder { width: 100%; }
}
</style>
