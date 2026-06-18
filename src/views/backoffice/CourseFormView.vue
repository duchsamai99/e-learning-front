<template>
  <div>
    <h1 class="text-h5 font-weight-bold mb-6">{{ isEdit ? 'Edit Online Class' : 'New Online Class' }}</h1>

    <v-card>
      <v-card-text>
        <v-form ref="formRef" @submit.prevent="submit">
          <v-row>
            <v-col cols="12">
              <v-text-field v-model="form.title" label="Online Class Title" variant="outlined"
                :rules="[r => !!r || 'Required']" />
            </v-col>
            <v-col cols="12">
              <v-textarea v-model="form.description" label="Description" variant="outlined" rows="4" />
            </v-col>
            <v-col cols="12" sm="6">
              <v-select v-model="form.category_id" label="Category"
                :items="categories.categories.map(c => ({ title: c.name, value: c.id }))"
                variant="outlined" />
            </v-col>
            <v-col cols="12" sm="6">
              <v-select v-model="form.level" label="Level"
                :items="['beginner', 'intermediate', 'advanced']"
                variant="outlined" />
            </v-col>
            <v-col cols="12" sm="6">
              <v-text-field v-model.number="form.price" label="Price ($)" type="number" min="0"
                step="0.01" variant="outlined" />
            </v-col>
            <v-col cols="12" sm="6">
              <v-select v-model="form.status" label="Status"
                :items="['draft', 'published', 'archived']"
                variant="outlined" />
            </v-col>
            <v-col cols="12">
              <v-text-field v-model="form.thumbnail" label="Thumbnail URL" variant="outlined"
                prepend-inner-icon="mdi-image" />
            </v-col>
          </v-row>

          <v-alert v-if="error" type="error" class="mb-4">{{ error }}</v-alert>

          <div class="d-flex gap-3">
            <v-btn type="submit" color="primary" size="large" :loading="saving">
              {{ isEdit ? 'Update' : 'Create' }} Online Class
            </v-btn>
            <v-btn variant="outlined" to="/admin/my-courses">Cancel</v-btn>
          </div>
        </v-form>
      </v-card-text>
    </v-card>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useCoursesStore } from '@/stores/courses';
import { useCategoriesStore } from '@/stores/categories';

const route = useRoute();
const router = useRouter();
const coursesStore = useCoursesStore();
const categories = useCategoriesStore();

const isEdit = computed(() => !!route.params.id);
const formRef = ref();
const saving = ref(false);
const error = ref('');

const form = ref({
  title: '',
  description: '',
  category_id: null,
  level: 'beginner',
  price: 0,
  status: 'draft',
  thumbnail: '',
});

async function submit() {
  const { valid } = await formRef.value.validate();
  if (!valid) return;
  saving.value = true;
  error.value = '';
  try {
    if (isEdit.value) {
      await coursesStore.updateCourse(route.params.id, form.value);
    } else {
      await coursesStore.createCourse(form.value);
    }
    router.push('/admin/my-courses');
  } catch (err) {
    error.value = err.response?.data?.message || 'Failed to save course';
  } finally {
    saving.value = false;
  }
}

onMounted(async () => {
  await categories.fetch();
  if (isEdit.value) {
    await coursesStore.fetchCourse(route.params.id);
    const c = coursesStore.current;
    if (c) {
      form.value = {
        title: c.title,
        description: c.description,
        category_id: c.category_id,
        level: c.level,
        price: c.price,
        status: c.status,
        thumbnail: c.thumbnail || '',
      };
    }
  }
});
</script>

<style scoped>
.gap-3 { gap: 12px; }
</style>

