<template>
  <v-app style="background:#1a1a2e">
    <v-container class="fill-height" fluid>
      <v-row justify="center" align="center" class="fill-height">
        <v-col cols="12" sm="8" md="5" lg="4">

          <!-- Logo -->
          <div class="text-center mb-8">
            <v-icon icon="mdi-shield-account" size="64" color="primary" />
            <h1 class="text-h5 font-weight-bold text-white mt-2">Back Office</h1>
            <p class="text-grey text-body-2 mt-1">Administrator & Instructor Portal</p>
          </div>

          <v-card rounded="lg" elevation="12" color="grey-darken-4">
            <v-card-text class="pa-8">
              <h2 class="text-h6 font-weight-bold text-white mb-6">Sign in to continue</h2>

              <v-alert v-if="error" type="error" class="mb-5" density="compact" closable @click:close="error=''">
                {{ error }}
              </v-alert>

              <v-form ref="formRef" @submit.prevent="submit">
                <v-text-field
                  v-model="form.email"
                  label="Email"
                  type="email"
                  variant="outlined"
                  prepend-inner-icon="mdi-email-outline"
                  bg-color="grey-darken-3"
                  base-color="grey"
                  color="primary"
                  class="mb-4"
                  :rules="[r => !!r || 'Required', r => /.+@.+/.test(r) || 'Invalid email']"
                />
                <v-text-field
                  v-model="form.password"
                  label="Password"
                  :type="showPass ? 'text' : 'password'"
                  variant="outlined"
                  prepend-inner-icon="mdi-lock-outline"
                  :append-inner-icon="showPass ? 'mdi-eye-off' : 'mdi-eye'"
                  @click:append-inner="showPass = !showPass"
                  bg-color="grey-darken-3"
                  base-color="grey"
                  color="primary"
                  class="mb-6"
                  :rules="[r => !!r || 'Required']"
                />
                <v-btn
                  type="submit"
                  color="primary"
                  block
                  size="large"
                  :loading="loading"
                  prepend-icon="mdi-login"
                >
                  Sign In
                </v-btn>
              </v-form>
            </v-card-text>
          </v-card>

          <!-- Back to front office -->
          <div class="text-center mt-6">
            <router-link to="/" class="text-grey text-body-2 text-decoration-none">
              <v-icon icon="mdi-arrow-left" size="small" class="mr-1" />
              Back to Front Office
            </router-link>
          </div>

        </v-col>
      </v-row>
    </v-container>
  </v-app>
</template>

<script setup>
import { ref } from 'vue';
import { useAuthStore } from '@/stores/auth';
import { useRouter } from 'vue-router';

const auth = useAuthStore();
const router = useRouter();

const formRef = ref();
const showPass = ref(false);
const loading = ref(false);
const error = ref('');
const form = ref({ email: '', password: '' });

async function submit() {
  const { valid } = await formRef.value.validate();
  if (!valid) return;

  loading.value = true;
  error.value = '';
  try {
    await auth.login(form.value);

    if (!auth.isInstructor && !auth.isAdmin) {
      auth.logout();
      error.value = 'Access denied. Admin or Instructor account required.';
      return;
    }

    router.push('/admin');
  } catch (err) {
    error.value = err.response?.data?.message || 'Invalid email or password.';
  } finally {
    loading.value = false;
  }
}
</script>

