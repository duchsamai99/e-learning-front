<template>
  <v-container class="fill-height" fluid>
    <v-row justify="center" align="center" class="fill-height">
      <v-col cols="12" sm="8" md="5" lg="4">
        <v-card elevation="8" rounded="lg">
          <v-card-title class="text-h5 font-weight-bold pa-6 pb-2">
            <v-icon icon="mdi-account-plus" color="primary" class="mr-2" />
            Register
          </v-card-title>
          <v-card-text class="pa-6">
            <v-alert v-if="auth.error" type="error" class="mb-4" closable @click:close="auth.error = null">
              {{ auth.error }}
            </v-alert>
            <v-form @submit.prevent="submit" ref="formRef">
              <v-text-field v-model="form.name" label="Full Name" prepend-inner-icon="mdi-account" variant="outlined"
                :rules="[r => !!r || 'Required']" class="mb-3" />
              <v-text-field v-model="form.email" label="Email" type="email" prepend-inner-icon="mdi-email" variant="outlined"
                :rules="[r => !!r || 'Required', r => /.+@.+/.test(r) || 'Invalid email']" class="mb-3" />

              <v-text-field v-model="form.password" label="Password" :type="showPass ? 'text' : 'password'"
                prepend-inner-icon="mdi-lock" :append-inner-icon="showPass ? 'mdi-eye-off' : 'mdi-eye'"
                @click:append-inner="showPass = !showPass" variant="outlined"
                :rules="[r => !!r || 'Required', r => r.length >= 6 || 'Min 6 chars']" class="mb-4" />
              <v-btn type="submit" color="primary" block size="large" :loading="auth.loading">Create Account</v-btn>
            </v-form>
          </v-card-text>
          <v-card-text class="text-center pt-0">
            Already have an account? <router-link to="/login" class="text-primary">Login</router-link>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>
  </v-container>
</template>

<script setup>
import { ref } from 'vue';
import { useAuthStore } from '@/stores/auth';
import { useRouter } from 'vue-router';

const auth = useAuthStore();
const router = useRouter();
const formRef = ref();
const showPass = ref(false);
const form = ref({ name: '', email: '', password: '', role: 'student' });

async function submit() {
  const { valid } = await formRef.value.validate();
  if (!valid) return;
  try {
    await auth.register(form.value);
    router.push('/dashboard');
  } catch {}
}
</script>
