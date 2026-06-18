<template>
  <div>
    <!-- Hero -->
    <v-sheet color="primary" class="py-16">
      <v-container style="max-width:900px">
        <v-row justify="center">
          <v-col cols="12" class="text-center">
            <h1 class="text-h3 font-weight-bold text-white mb-4">Contact Us</h1>
            <p class="text-h6 text-white opacity-90">
              Have a question? We'd love to hear from you.
            </p>
          </v-col>
        </v-row>
      </v-container>
    </v-sheet>

    <v-container style="max-width:1000px" class="py-14">
      <v-row>
        <!-- Contact Form -->
        <v-col cols="12" md="7">
          <h2 class="text-h5 font-weight-bold mb-6">Send us a message</h2>
          <v-card variant="outlined" rounded="lg">
            <v-card-text class="pa-6">
              <v-form ref="formRef" @submit.prevent="submit">
                <v-row>
                  <v-col cols="12" sm="6">
                    <v-text-field
                      v-model="form.name"
                      label="Full Name"
                      variant="outlined"
                      prepend-inner-icon="mdi-account"
                      :rules="[r => !!r || 'Required']"
                    />
                  </v-col>
                  <v-col cols="12" sm="6">
                    <v-text-field
                      v-model="form.email"
                      label="Email Address"
                      type="email"
                      variant="outlined"
                      prepend-inner-icon="mdi-email"
                      :rules="[r => !!r || 'Required', r => /.+@.+/.test(r) || 'Invalid email']"
                    />
                  </v-col>
                  <v-col cols="12">
                    <v-select
                      v-model="form.subject"
                      label="Subject"
                      :items="subjects"
                      variant="outlined"
                      prepend-inner-icon="mdi-tag"
                      :rules="[r => !!r || 'Required']"
                    />
                  </v-col>
                  <v-col cols="12">
                    <v-textarea
                      v-model="form.message"
                      label="Message"
                      variant="outlined"
                      rows="5"
                      prepend-inner-icon="mdi-message-text"
                      :rules="[r => !!r || 'Required', r => r.length >= 10 || 'Min 10 characters']"
                    />
                  </v-col>
                </v-row>

                <v-alert v-if="sent" type="success" class="mb-4" closable @click:close="sent=false">
                  Thank you! Your message has been sent. We'll get back to you within 24 hours.
                </v-alert>

                <v-btn type="submit" color="primary" size="large" :loading="sending" block>
                  <v-icon icon="mdi-send" class="mr-2" /> Send Message
                </v-btn>
              </v-form>
            </v-card-text>
          </v-card>
        </v-col>

        <!-- Contact Info -->
        <v-col cols="12" md="5">
          <h2 class="text-h5 font-weight-bold mb-6">Get in touch</h2>

          <v-card v-for="info in contactInfo" :key="info.label" variant="tonal" :color="info.color"
            rounded="lg" class="mb-4">
            <v-card-text class="d-flex align-center pa-4">
              <v-icon :icon="info.icon" :color="info.color" size="32" class="mr-4" />
              <div>
                <div class="font-weight-bold">{{ info.label }}</div>
                <div class="text-body-2">{{ info.value }}</div>
              </div>
            </v-card-text>
          </v-card>

          <v-card variant="outlined" rounded="lg" class="mt-6">
            <v-card-title class="text-body-1 font-weight-bold pa-4 pb-2">Office Hours</v-card-title>
            <v-card-text>
              <div class="d-flex justify-space-between text-body-2 mb-1">
                <span class="text-grey-darken-1">Monday – Friday</span>
                <span class="font-weight-medium">9:00 AM – 6:00 PM</span>
              </div>
              <div class="d-flex justify-space-between text-body-2 mb-1">
                <span class="text-grey-darken-1">Saturday</span>
                <span class="font-weight-medium">10:00 AM – 4:00 PM</span>
              </div>
              <div class="d-flex justify-space-between text-body-2">
                <span class="text-grey-darken-1">Sunday</span>
                <span class="text-grey">Closed</span>
              </div>
            </v-card-text>
          </v-card>

          <!-- Social links -->
          <div class="mt-6">
            <div class="font-weight-bold mb-3">Follow Us</div>
            <div class="d-flex gap-2">
              <v-btn v-for="s in social" :key="s.icon" :icon="s.icon" variant="outlined"
                :color="s.color" size="small" />
            </div>
          </div>
        </v-col>
      </v-row>
    </v-container>
  </div>
</template>

<script setup>
import { ref } from 'vue';

const formRef = ref();
const sending = ref(false);
const sent = ref(false);

const form = ref({ name: '', email: '', subject: '', message: '' });

const subjects = [
  'General Inquiry',
  'Course Support',
  'Technical Issue',
  'Billing & Payments',
  'Become an Instructor',
  'Partnership',
  'Other',
];

const contactInfo = [
  { label: 'Email', value: 'support@elearning.com', icon: 'mdi-email', color: 'primary' },
  { label: 'Phone', value: '+1 (555) 123-4567', icon: 'mdi-phone', color: 'success' },
  { label: 'Address', value: '123 Learning Street, Tech City, TC 10101', icon: 'mdi-map-marker', color: 'warning' },
];

const social = [
  { icon: 'mdi-facebook', color: 'blue' },
  { icon: 'mdi-twitter', color: 'light-blue' },
  { icon: 'mdi-linkedin', color: 'blue-darken-3' },
  { icon: 'mdi-instagram', color: 'pink' },
  { icon: 'mdi-youtube', color: 'red' },
];

async function submit() {
  const { valid } = await formRef.value.validate();
  if (!valid) return;
  sending.value = true;
  await new Promise(r => setTimeout(r, 1000));
  sending.value = false;
  sent.value = true;
  form.value = { name: '', email: '', subject: '', message: '' };
  formRef.value.resetValidation();
}
</script>

<style scoped>
.gap-2 { gap: 8px; }
</style>
