<template>
  <main class="account-page">
    <v-container class="page-container">
      <header class="page-header">
        <div>
          <span class="eyebrow">Scheduled learning</span>
          <h1>My In-Person Classes</h1>
          <p>Review your schedule, venue, and payment status in one place.</p>
        </div>
        <v-btn color="deep-purple" to="/classes" prepend-icon="mdi-school-outline" rounded="lg">Find a class</v-btn>
      </header>

      <div v-if="loading" class="registration-list">
        <v-skeleton-loader v-for="i in 3" :key="i" type="image, article, actions" class="rounded-xl" />
      </div>

      <section v-else-if="!registrations.length" class="empty-state">
        <v-icon icon="mdi-calendar-blank-outline" size="56" />
        <h2>No in-person classes scheduled</h2>
        <p>Meet instructors and other learners in a hands-on classroom experience.</p>
        <v-btn color="deep-purple" to="/classes" rounded="lg">Browse in-person classes</v-btn>
      </section>

      <section v-else class="registration-list">
        <article v-for="reg in registrations" :key="reg.id" class="registration-card">
          <div class="registration-image" :style="{ backgroundImage: `url(${cover(reg)})` }">
            <span class="status-chip" :class="reg.payment_status">
              <v-icon :icon="statusIcon(reg.payment_status)" size="15" />
              {{ statusLabel(reg.payment_status) }}
            </span>
          </div>

          <div class="registration-content">
            <div class="class-copy">
              <span class="class-type">In-Person Class</span>
              <h2>{{ reg.class_title }}</h2>
              <p>Led by {{ reg.instructor_name }}</p>
            </div>

            <div class="details-grid">
              <div class="detail">
                <span class="detail-icon purple"><v-icon icon="mdi-calendar-month-outline" size="20" /></span>
                <div><small>Date</small><strong>{{ formatDate(reg.start_datetime) }}</strong></div>
              </div>
              <div class="detail">
                <span class="detail-icon blue"><v-icon icon="mdi-clock-outline" size="20" /></span>
                <div><small>Time</small><strong>{{ formatTime(reg.start_datetime) }} - {{ formatTime(reg.end_datetime) }}</strong></div>
              </div>
              <div class="detail">
                <span class="detail-icon orange"><v-icon icon="mdi-map-marker-outline" size="20" /></span>
                <div><small>Venue</small><strong>{{ reg.location || 'To be confirmed' }}</strong></div>
              </div>
            </div>
          </div>

          <div class="registration-action">
            <small>Registration fee</small>
            <strong class="price">{{ reg.amount ? '$' + Number(reg.amount).toFixed(2) : 'Free' }}</strong>
            <v-btn
              v-if="reg.payment_status === 'pending'"
              color="deep-purple"
              :to="`/payment/checkout?class_id=${reg.class_id}&slot_id=${reg.slot_id}`"
              rounded="lg"
              block
            >
              Complete Payment
            </v-btn>
            <v-btn v-else color="deep-purple" variant="tonal" :to="`/classes/${reg.class_id}`" rounded="lg" block>
              View Class
            </v-btn>
          </div>
        </article>
      </section>
    </v-container>
  </main>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { paymentApi } from '@/api';
const registrations = ref([]);
const loading = ref(true);
function cover(reg) { return reg.thumbnail || `https://picsum.photos/seed/class-${reg.class_id}/640/360`; }
function formatDate(d) { return new Date(d).toLocaleDateString('en-US', { weekday:'short', month:'short', day:'numeric', year:'numeric' }); }
function formatTime(d) { return new Date(d).toLocaleTimeString('en-US', { hour:'2-digit', minute:'2-digit' }); }
function statusIcon(s) { return { paid:'mdi-check-circle', pending:'mdi-clock-outline', failed:'mdi-close-circle', refunded:'mdi-cash-refund' }[s] || 'mdi-help-circle'; }
function statusLabel(s) { return { paid:'Payment complete', pending:'Payment pending', failed:'Payment failed', refunded:'Refunded' }[s] || s; }
onMounted(async () => {
  try { const { data } = await paymentApi.myRegistrations(); registrations.value = data; }
  finally { loading.value = false; }
});
</script>

<style scoped>
.account-page { background:linear-gradient(180deg,#f5f1ff 0,#f8fafc 300px); min-height:100vh; padding:124px 0 72px; }
.page-container { max-width:1180px; }
.page-header { align-items:end; display:flex; justify-content:space-between; margin-bottom:32px; }
.eyebrow { color:#673ab7; display:block; font-size:.73rem; font-weight:800; letter-spacing:.13em; margin-bottom:8px; text-transform:uppercase; }
.page-header h1 { color:#211839; font-size:clamp(2rem,4vw,3.1rem); letter-spacing:-.04em; line-height:1.1; margin:0 0 8px; }
.page-header p { color:#817990; margin:0; }
.registration-list { display:flex; flex-direction:column; gap:20px; }
.registration-card { align-items:stretch; background:#fff; border:1px solid #e6e0ef; border-radius:20px; box-shadow:0 10px 28px rgba(55,34,88,.08); display:grid; grid-template-columns:210px minmax(0,1fr) 220px; overflow:hidden; transition:.25s ease; }
.registration-card:hover { box-shadow:0 18px 40px rgba(55,34,88,.14); transform:translateY(-3px); }
.registration-image { background-position:center; background-size:cover; min-height:210px; padding:14px; position:relative; }
.registration-image::after { background:linear-gradient(to top,rgba(25,12,48,.35),transparent 70%); content:""; inset:0; position:absolute; }
.status-chip { align-items:center; backdrop-filter:blur(8px); border-radius:50px; display:inline-flex; font-size:.69rem; font-weight:800; gap:4px; padding:7px 10px; position:relative; text-transform:capitalize; z-index:1; }
.status-chip.pending { background:#fff3d7; color:#a96d00; }
.status-chip.paid { background:#e5f8ed; color:#17814a; }
.status-chip.failed { background:#ffebee; color:#c62828; }
.status-chip.refunded { background:#edf0f4; color:#56606f; }
.registration-content { padding:24px; }
.class-type { color:#673ab7; font-size:.68rem; font-weight:800; letter-spacing:.11em; text-transform:uppercase; }
.class-copy h2 { color:#251b39; font-size:1.2rem; margin:7px 0 4px; }
.class-copy p { color:#90889c; font-size:.8rem; margin:0; }
.details-grid { display:grid; gap:12px; grid-template-columns:repeat(3,minmax(0,1fr)); margin-top:26px; }
.detail { align-items:center; display:flex; gap:9px; min-width:0; }
.detail-icon { align-items:center; border-radius:10px; display:flex; flex-shrink:0; height:38px; justify-content:center; width:38px; }
.detail-icon.purple { background:#f0e8ff; color:#673ab7; }
.detail-icon.blue { background:#e6f1ff; color:#1976d2; }
.detail-icon.orange { background:#fff0df; color:#e48319; }
.detail small,.detail strong { display:block; }
.detail small { color:#9a92a5; font-size:.65rem; margin-bottom:2px; text-transform:uppercase; }
.detail strong { color:#40384c; font-size:.73rem; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
.registration-action { align-items:stretch; background:#faf8fd; border-left:1px solid #eee8f5; display:flex; flex-direction:column; justify-content:center; padding:22px; text-align:center; }
.registration-action :deep(.v-btn) { height:auto; min-height:48px; padding:12px 14px; }
.registration-action :deep(.v-btn__content) { line-height:1.25; white-space:normal; }
.registration-action small { color:#92899f; font-size:.67rem; text-transform:uppercase; }
.price { color:#673ab7; font-size:1.6rem; margin:4px 0 18px; }
.empty-state { background:#fff; border:1px dashed #d2c4e7; border-radius:22px; color:#673ab7; padding:70px 24px; text-align:center; }
.empty-state h2 { color:#251b39; margin:16px 0 8px; }
.empty-state p { color:#8c8498; margin:0 auto 22px; max-width:480px; }
@media (max-width:1000px) {
  .registration-card { grid-template-columns:170px minmax(0,1fr); }
  .registration-action { border-left:0; border-top:1px solid #eee8f5; flex-direction:row; gap:16px; grid-column:1/-1; justify-content:flex-end; text-align:left; }
  .registration-action small { align-self:center; }
  .registration-action .price { align-self:center; margin:0 auto 0 0; }
  .registration-action .v-btn { max-width:230px; }
  .details-grid { grid-template-columns:1fr; }
}
@media (max-width:600px) {
  .account-page { padding-top:104px; }
  .page-header { align-items:flex-start; flex-direction:column; gap:18px; }
  .page-header .v-btn { width:100%; }
  .registration-card { display:block; }
  .registration-image { min-height:180px; }
  .registration-content { padding:20px; }
  .registration-action { align-items:stretch; display:flex; flex-direction:column; gap:4px; text-align:center; }
  .registration-action .price { margin:2px 0 16px; }
  .registration-action .v-btn { max-width:none; }
}
</style>
