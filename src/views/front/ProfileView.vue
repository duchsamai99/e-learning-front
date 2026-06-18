<template>
  <v-container class="py-8" max-width="600">
    <h1 class="text-h4 font-weight-bold mb-6">My Profile</h1>

    <v-card>
      <v-card-text class="pa-6">
        <div class="d-flex align-center mb-6">
          <v-avatar size="80" color="primary" class="mr-4">
            <span class="text-h5 text-white font-weight-bold">{{ initials }}</span>
          </v-avatar>
          <div>
            <div class="text-h6 font-weight-bold">{{ auth.user?.name }}</div>
            <div class="text-body-2 text-grey">{{ auth.user?.email }}</div>
            <v-chip size="small" :color="roleColor" class="mt-1">{{ auth.user?.role }}</v-chip>
          </div>
        </div>

        <v-divider class="mb-6" />

        <v-form ref="formRef" @submit.prevent="save">
          <v-text-field v-model="form.name" label="Full Name" variant="outlined"
            prepend-inner-icon="mdi-account" :rules="[r => !!r || 'Required']" class="mb-3" />
          <v-text-field v-model="form.email" label="Email" type="email" variant="outlined"
            prepend-inner-icon="mdi-email" :rules="[r => !!r || 'Required']" class="mb-4" />

          <v-alert v-if="message" :type="messageType" class="mb-4" closable @click:close="message=''">
            {{ message }}
          </v-alert>

          <v-btn type="submit" color="primary" :loading="saving">Save Changes</v-btn>
        </v-form>
      </v-card-text>
    </v-card>
  </v-container>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { useAuthStore } from '@/stores/auth';
import { authApi } from '@/api';

const auth = useAuthStore();
const formRef = ref();
const saving = ref(false);
const message = ref('');
const messageType = ref('success');

const form = ref({ name: '', email: '' });

const initials = computed(() => {
  return (auth.user?.name || '').split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);
});
const roleColor = computed(() => ({ admin: 'error', instructor: 'primary', student: 'success' }[auth.user?.role] || 'grey'));

async function save() {
  const { valid } = await formRef.value.validate();
  if (!valid) return;
  saving.value = true;
  try {
    const { data } = await authApi.updateMe(form.value);
    auth.user = data;
    message.value = 'Profile updated successfully.';
    messageType.value = 'success';
  } catch (err) {
    message.value = err.response?.data?.message || 'Failed to update profile.';
    messageType.value = 'error';
  } finally {
    saving.value = false;
  }
}

onMounted(() => {
  form.value = { name: auth.user?.name || '', email: auth.user?.email || '' };
});
</script>
