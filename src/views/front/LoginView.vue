<template>
  <div class="login-page">
    <!-- Left panel – branding (hidden on mobile) -->
    <div class="login-brand">
      <div class="brand-inner">
        <div class="brand-logo">
          <v-icon icon="mdi-school" size="40" color="white" />
          <span>E-Learning</span>
        </div>
        <h1 class="brand-headline">Learn without<br>limits.</h1>
        <p class="brand-sub">Expert-led online courses and live in-person classes to grow your skills at your own pace.</p>
        <div class="brand-features">
          <div v-for="f in features" :key="f.text" class="brand-feature">
            <v-icon :icon="f.icon" size="18" color="white" class="mr-2" />
            <span>{{ f.text }}</span>
          </div>
        </div>
      </div>
      <div class="brand-overlay" />
    </div>

    <!-- Right panel – form -->
    <div class="login-form-wrap">
      <div class="login-form-inner">
        <!-- Mobile logo -->
        <div class="mobile-logo">
          <v-icon icon="mdi-school" size="28" color="primary" class="mr-2" />
          <span>E-Learning</span>
        </div>

        <h2 class="form-title">Welcome back</h2>
        <p class="form-sub">Sign in to continue learning</p>

        <v-alert
          v-if="auth.error"
          type="error"
          variant="tonal"
          rounded="lg"
          class="mb-5"
          closable
          @click:close="auth.error = null"
        >
          {{ auth.error }}
        </v-alert>

        <v-form @submit.prevent="submit" ref="formRef">
          <label class="field-label">Email address</label>
          <v-text-field
            v-model="form.email"
            type="email"
            placeholder="you@example.com"
            prepend-inner-icon="mdi-email-outline"
            variant="outlined"
            density="comfortable"
            rounded="lg"
            :rules="[r => !!r || 'Required', r => /.+@.+/.test(r) || 'Invalid email']"
            class="mb-1"
          />

          <label class="field-label">Password</label>
          <v-text-field
            v-model="form.password"
            :type="showPass ? 'text' : 'password'"
            placeholder="Your password"
            prepend-inner-icon="mdi-lock-outline"
            :append-inner-icon="showPass ? 'mdi-eye-off-outline' : 'mdi-eye-outline'"
            @click:append-inner="showPass = !showPass"
            variant="outlined"
            density="comfortable"
            rounded="lg"
            :rules="[r => !!r || 'Required']"
            class="mb-5"
          />

          <v-btn
            type="submit"
            color="primary"
            block
            size="large"
            rounded="lg"
            :loading="auth.loading"
            class="login-btn"
          >
            Sign In
          </v-btn>
        </v-form>

        <div class="form-footer">
          Don't have an account?
          <router-link to="/register" class="text-primary font-weight-medium">Create one free</router-link>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import { useAuthStore } from '@/stores/auth';
import { useRouter } from 'vue-router';

const auth = useAuthStore();
const router = useRouter();
const formRef = ref();
const showPass = ref(false);
const form = ref({ email: '', password: '' });

const features = [
  { icon: 'mdi-video-outline',        text: 'HD video lessons on-demand' },
  { icon: 'mdi-certificate-outline',  text: 'Earn verified certificates' },
  { icon: 'mdi-account-group-outline',text: 'Expert instructors worldwide' },
];

async function submit() {
  const { valid } = await formRef.value.validate();
  if (!valid) return;
  try {
    await auth.login(form.value);
    router.push('/dashboard');
  } catch {}
}
</script>

<style scoped>
/* ── Page shell ── */
.login-page {
  display: flex;
  min-height: 100vh;
  padding-top: 76px; /* account for fixed navbar */
  background: #f8faff;
}

/* ── Left brand panel ── */
.login-brand {
  position: relative;
  flex: 1;
  display: none; /* hidden on mobile */
  background: linear-gradient(135deg, #1565c0 0%, #1976d2 45%, #42a5f5 100%);
  overflow: hidden;
}

@media (min-width: 900px) {
  .login-brand { display: flex; }
}

.brand-overlay {
  position: absolute;
  inset: 0;
  background: url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.04'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E");
}

.brand-inner {
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  justify-content: center;
  padding: 48px 52px;
  color: white;
}

.brand-logo {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 1.25rem;
  font-weight: 700;
  margin-bottom: 48px;
  opacity: 0.95;
}

.brand-headline {
  font-size: clamp(2rem, 3.2vw, 2.8rem);
  font-weight: 800;
  line-height: 1.15;
  margin-bottom: 16px;
  letter-spacing: -0.02em;
}

.brand-sub {
  font-size: 1rem;
  line-height: 1.7;
  opacity: 0.85;
  max-width: 360px;
  margin-bottom: 36px;
}

.brand-features {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.brand-feature {
  display: flex;
  align-items: center;
  font-size: 0.9rem;
  opacity: 0.9;
  font-weight: 500;
}

/* ── Right form panel ── */
.login-form-wrap {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 40px 24px;
}

@media (min-width: 900px) {
  .login-form-wrap {
    width: 480px;
    flex-shrink: 0;
  }
}

.login-form-inner {
  width: 100%;
  max-width: 400px;
}

/* Mobile logo */
.mobile-logo {
  display: flex;
  align-items: center;
  font-size: 1.1rem;
  font-weight: 700;
  color: #1976d2;
  margin-bottom: 28px;
}
@media (min-width: 900px) {
  .mobile-logo { display: none; }
}

.form-title {
  font-size: 1.75rem;
  font-weight: 800;
  color: #0f172a;
  margin-bottom: 6px;
  letter-spacing: -0.02em;
}

.form-sub {
  font-size: 0.95rem;
  color: #64748b;
  margin-bottom: 28px;
}

.field-label {
  display: block;
  font-size: 0.82rem;
  font-weight: 600;
  color: #374151;
  margin-bottom: 4px;
  letter-spacing: 0.01em;
}

.login-btn {
  font-weight: 600;
  font-size: 1rem;
  letter-spacing: 0.01em;
  height: 48px !important;
}

.form-footer {
  text-align: center;
  margin-top: 20px;
  font-size: 0.9rem;
  color: #64748b;
}
</style>
