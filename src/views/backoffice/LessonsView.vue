<template>
  <div>
    <div class="d-flex align-center justify-space-between mb-6">
      <div>
        <h1 class="text-h5 font-weight-bold">Lessons</h1>
        <p class="text-grey text-body-2 mt-1" v-if="courseName">{{ courseName }}</p>
      </div>
      <v-btn color="primary" prepend-icon="mdi-plus" @click="openDialog()">Add Lesson</v-btn>
    </div>

    <v-card>
      <v-data-table :items="lessons" :headers="headers" :loading="loading" item-value="id">
        <template #item.order_index="{ item }">
          <v-chip size="x-small" color="primary" variant="tonal">{{ item.order_index + 1 }}</v-chip>
        </template>
        <template #item.attachments="{ item }">
          <div class="d-flex" style="gap:6px">
            <v-icon v-if="item.video_url" icon="mdi-video-check" color="success" size="20">
              <v-tooltip activator="parent">Has Video</v-tooltip>
            </v-icon>
            <v-icon v-if="item.document_url" icon="mdi-paperclip" color="primary" size="20">
              <v-tooltip activator="parent">Has Document</v-tooltip>
            </v-icon>
            <span v-if="!item.video_url && !item.document_url" class="text-caption text-grey">—</span>
          </div>
        </template>
        <template #item.duration="{ item }">
          {{ item.duration ? item.duration + ' min' : '—' }}
        </template>
        <template #item.actions="{ item }">
          <v-btn icon size="small" variant="text" color="primary" @click="openDialog(item)">
            <v-icon>mdi-pencil</v-icon>
            <v-tooltip activator="parent">Edit</v-tooltip>
          </v-btn>
          <v-btn icon size="small" variant="text" color="error" @click="confirmDelete(item)">
            <v-icon>mdi-delete</v-icon>
            <v-tooltip activator="parent">Delete</v-tooltip>
          </v-btn>
        </template>
      </v-data-table>
    </v-card>

    <!-- ── Add / Edit Dialog ── -->
    <v-dialog v-model="dialog" max-width="700" persistent scrollable>
      <v-card>
        <v-card-title class="pa-4 pb-0 d-flex align-center">
          <v-icon icon="mdi-book-edit" color="primary" class="mr-2" />
          {{ editing ? 'Edit' : 'New' }} Lesson
        </v-card-title>
        <v-divider class="mt-3" />

        <v-card-text class="pa-5" style="max-height:78vh; overflow-y:auto">
          <v-form ref="formRef">

            <!-- Title -->
            <v-text-field
              v-model="form.title"
              label="Lesson Title"
              variant="outlined"
              prepend-inner-icon="mdi-format-title"
              :rules="[r => !!r || 'Required']"
              class="mb-4"
            />

            <!-- Content -->
            <div class="mb-1 text-body-2 text-grey-darken-1">
              <v-icon size="16" icon="mdi-text-box-outline" class="mr-1" />Lesson Content / Notes
            </div>
            <RichTextEditor
              v-model="form.content"
              placeholder="Write lesson content, notes, or reading material..."
              hint="Supports bold, italic, headings, lists, links and more"
              class="mb-5"
            />

            <v-divider class="mb-4" />

            <!-- ── VIDEO SECTION ── -->
            <div class="section-label mb-2">
              <v-icon icon="mdi-video" color="blue" size="18" class="mr-1" />
              <span class="text-body-2 font-weight-bold">Video</span>
            </div>

            <v-btn-toggle v-model="videoSource" mandatory color="primary" variant="outlined" density="compact" class="mb-3">
              <v-btn value="url" size="small" prepend-icon="mdi-link">URL</v-btn>
              <v-btn value="upload" size="small" prepend-icon="mdi-upload">Upload from PC</v-btn>
            </v-btn-toggle>

            <!-- URL -->
            <v-text-field
              v-if="videoSource === 'url'"
              v-model="form.video_url"
              label="Video URL (YouTube / Vimeo / direct link)"
              variant="outlined"
              prepend-inner-icon="mdi-link"
              clearable
              class="mb-4"
            />

            <!-- Upload -->
            <div v-else class="mb-4">
              <v-file-input
                v-model="videoFile"
                label="Upload Video File"
                variant="outlined"
                prepend-icon=""
                prepend-inner-icon="mdi-video-plus"
                accept="video/mp4,video/webm,video/ogg,.mov,.mkv,.avi"
                hint="Max 500 MB — MP4, WebM, OGG, MOV, MKV, AVI"
                persistent-hint
                :loading="videoUploading"
                :disabled="videoUploading"
                clearable
                @update:model-value="onVideoChange"
              />
              <div v-if="videoUploading" class="mt-2">
                <v-progress-linear :model-value="videoProgress" color="primary" rounded height="6" />
                <div class="text-caption text-grey mt-1">Uploading video... {{ videoProgress }}%</div>
              </div>
              <v-alert v-if="form.video_url && !videoUploading && videoSource === 'upload'"
                type="success" variant="tonal" density="compact" class="mt-2" prepend-icon="mdi-check-circle">
                Video uploaded
                <template #append>
                  <v-btn size="x-small" variant="text" color="error" @click="form.video_url = ''; videoFile = null">Remove</v-btn>
                </template>
              </v-alert>
            </div>

            <v-divider class="mb-4" />

            <!-- ── DOCUMENT SECTION ── -->
            <div class="section-label mb-3">
              <v-icon icon="mdi-paperclip" color="orange" size="18" class="mr-1" />
              <span class="text-body-2 font-weight-bold">Attachment / Document</span>
            </div>

            <!-- Existing document -->
            <v-alert
              v-if="form.document_url && !docUploading"
              type="info" variant="tonal" density="compact" class="mb-3"
              prepend-icon="mdi-file-check"
            >
              <div class="d-flex align-center justify-space-between">
                <span class="text-body-2">{{ docOriginalName || 'Document attached' }}</span>
                <div style="gap:6px" class="d-flex">
                  <v-btn size="x-small" variant="outlined" color="primary"
                    :href="form.document_url" target="_blank" prepend-icon="mdi-open-in-new">
                    Preview
                  </v-btn>
                  <v-btn size="x-small" variant="text" color="error" @click="removeDoc">Remove</v-btn>
                </div>
              </div>
            </v-alert>

            <v-file-input
              v-model="docFile"
              :label="form.document_url ? 'Replace Document' : 'Upload Document'"
              variant="outlined"
              prepend-icon=""
              prepend-inner-icon="mdi-file-upload"
              accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.zip,.rar,.7z,.txt,.csv"
              :hint="docHint"
              persistent-hint
              :loading="docUploading"
              :disabled="docUploading"
              clearable
              class="mb-2"
              @update:model-value="onDocChange"
            />
            <div v-if="docUploading" class="mb-3">
              <v-progress-linear :model-value="docProgress" color="orange" rounded height="6" />
              <div class="text-caption text-grey mt-1">Uploading document... {{ docProgress }}%</div>
            </div>

            <v-divider class="my-4" />

            <!-- Duration + Order -->
            <v-row>
              <v-col cols="6">
                <v-text-field v-model.number="form.duration" label="Duration (min)" type="number"
                  min="0" variant="outlined" prepend-inner-icon="mdi-clock-outline" />
              </v-col>
              <v-col cols="6">
                <v-text-field v-model.number="form.order_index" label="Order" type="number"
                  min="0" variant="outlined" prepend-inner-icon="mdi-sort-numeric-ascending" />
              </v-col>
            </v-row>

          </v-form>
        </v-card-text>

        <v-divider />
        <v-card-actions class="pa-4">
          <v-spacer />
          <v-btn variant="text" @click="closeDialog">Cancel</v-btn>
          <v-btn color="primary" :loading="saving" :disabled="videoUploading || docUploading" @click="save">
            <v-icon class="mr-1">mdi-content-save</v-icon> Save Lesson
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <!-- Delete Dialog -->
    <v-dialog v-model="deleteDialog" max-width="420">
      <v-card>
        <v-card-title class="text-h6 pa-4">Delete Lesson</v-card-title>
        <v-card-text>Delete <strong>{{ deletingItem?.title }}</strong>?</v-card-text>
        <v-card-actions>
          <v-spacer />
          <v-btn variant="text" @click="deleteDialog = false">Cancel</v-btn>
          <v-btn color="error" :loading="deleting" @click="doDelete">Delete</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <v-snackbar v-model="snackbar.show" :color="snackbar.color" timeout="3000" location="top">
      {{ snackbar.text }}
    </v-snackbar>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { useRoute } from 'vue-router';
import { lessonsApi, coursesApi, uploadApi } from '@/api';
import RichTextEditor from '@/components/RichTextEditor.vue';

const route = useRoute();
const courseId = route.params.id;

const lessons    = ref([]);
const loading    = ref(true);
const courseName = ref('');
const dialog     = ref(false);
const editing    = ref(null);
const saving     = ref(false);
const deleteDialog  = ref(false);
const deletingItem  = ref(null);
const deleting   = ref(false);
const formRef    = ref();
const snackbar   = ref({ show: false, text: '', color: 'success' });

// Video
const videoSource   = ref('url');
const videoFile     = ref(null);
const videoUploading = ref(false);
const videoProgress = ref(0);

// Document
const docFile        = ref(null);
const docUploading   = ref(false);
const docProgress    = ref(0);
const docOriginalName = ref('');

const docHint = computed(() => 'Max 50 MB — PDF, Word (.docx), Excel (.xlsx), PowerPoint, ZIP, RAR, CSV, TXT');

const defaultForm = () => ({
  title: '', content: '', video_url: '', document_url: '',
  duration: 0, order_index: lessons.value.length,
});
const form = ref(defaultForm());

const headers = [
  { title: '#',          key: 'order_index',  sortable: true  },
  { title: 'Title',      key: 'title',        sortable: true  },
  { title: 'Attachments',key: 'attachments',  sortable: false },
  { title: 'Duration',   key: 'duration',     sortable: true  },
  { title: 'Actions',    key: 'actions',      sortable: false },
];

// ── File type icon helper ─────────────────────────────────────────
function docIcon(url) {
  if (!url) return 'mdi-file';
  const ext = url.split('.').pop().toLowerCase();
  const map = {
    pdf: 'mdi-file-pdf-box', docx: 'mdi-file-word-box', doc: 'mdi-file-word-box',
    xlsx: 'mdi-file-excel-box', xls: 'mdi-file-excel-box',
    pptx: 'mdi-file-powerpoint-box', ppt: 'mdi-file-powerpoint-box',
    zip: 'mdi-folder-zip', rar: 'mdi-folder-zip', '7z': 'mdi-folder-zip',
    csv: 'mdi-file-delimited', txt: 'mdi-file-document',
  };
  return map[ext] || 'mdi-file';
}

// ── Open dialog ───────────────────────────────────────────────────
function openDialog(item = null) {
  editing.value      = item;
  videoFile.value    = null;
  docFile.value      = null;
  videoProgress.value = 0;
  docProgress.value  = 0;
  docOriginalName.value = '';

  if (item) {
    form.value = {
      title:        item.title        || '',
      content:      item.content      || '',
      video_url:    item.video_url    || '',
      document_url: item.document_url || '',
      duration:     item.duration     || 0,
      order_index:  item.order_index  || 0,
    };
    videoSource.value = item.video_url?.includes('/uploads/') ? 'upload' : 'url';
    if (item.document_url) {
      docOriginalName.value = decodeURIComponent(item.document_url.split('/').pop().replace(/^\d+-\d+-/, ''));
    }
  } else {
    form.value = defaultForm();
    videoSource.value = 'url';
  }
  dialog.value = true;
}

function closeDialog() {
  dialog.value = false;
  videoFile.value = null;
  docFile.value   = null;
}

// ── Upload helpers ────────────────────────────────────────────────
async function fakeProgress(progressRef, interval = 200, step = 5, max = 85) {
  const timer = setInterval(() => {
    if (progressRef.value < max) progressRef.value += step;
  }, interval);
  return timer;
}

async function onVideoChange(file) {
  if (!file) { form.value.video_url = ''; return; }
  videoUploading.value = true;
  videoProgress.value  = 0;
  const timer = await fakeProgress(videoProgress);
  try {
    const { data } = await uploadApi.video(file);
    videoProgress.value   = 100;
    form.value.video_url  = data.url;
    snackbar.value = { show: true, text: 'Video uploaded!', color: 'success' };
  } catch (err) {
    snackbar.value = { show: true, text: err.response?.data?.message || 'Video upload failed', color: 'error' };
    form.value.video_url = '';
    videoFile.value = null;
  } finally {
    clearInterval(timer);
    videoUploading.value = false;
  }
}

async function onDocChange(file) {
  if (!file) { form.value.document_url = ''; docOriginalName.value = ''; return; }
  docUploading.value = true;
  docProgress.value  = 0;
  const timer = await fakeProgress(docProgress);
  try {
    const { data } = await uploadApi.document(file);
    docProgress.value      = 100;
    form.value.document_url = data.url;
    docOriginalName.value   = data.originalName;
    snackbar.value = { show: true, text: 'Document uploaded!', color: 'success' };
  } catch (err) {
    snackbar.value = { show: true, text: err.response?.data?.message || 'Document upload failed', color: 'error' };
    form.value.document_url = '';
    docFile.value = null;
  } finally {
    clearInterval(timer);
    docUploading.value = false;
  }
}

function removeDoc() {
  form.value.document_url = '';
  docOriginalName.value = '';
  docFile.value = null;
}

// ── Save ──────────────────────────────────────────────────────────
async function save() {
  const { valid } = await formRef.value.validate();
  if (!valid) return;
  saving.value = true;
  try {
    if (editing.value) {
      await lessonsApi.update(editing.value.id, form.value);
      Object.assign(editing.value, form.value);
      snackbar.value = { show: true, text: 'Lesson updated!', color: 'success' };
    } else {
      const { data } = await lessonsApi.create({ ...form.value, course_id: Number(courseId) });
      lessons.value.push({ ...form.value, id: data.id, course_id: Number(courseId) });
      snackbar.value = { show: true, text: 'Lesson created!', color: 'success' };
    }
    dialog.value = false;
  } catch (err) {
    snackbar.value = { show: true, text: err.response?.data?.message || 'Save failed', color: 'error' };
  } finally {
    saving.value = false;
  }
}

function confirmDelete(item) { deletingItem.value = item; deleteDialog.value = true; }

async function doDelete() {
  deleting.value = true;
  try {
    await lessonsApi.remove(deletingItem.value.id);
    lessons.value = lessons.value.filter(l => l.id !== deletingItem.value.id);
    deleteDialog.value = false;
    snackbar.value = { show: true, text: 'Lesson deleted', color: 'success' };
  } finally {
    deleting.value = false;
  }
}

onMounted(async () => {
  try {
    const [lessonsRes, courseRes] = await Promise.all([
      lessonsApi.byCourse(courseId),
      coursesApi.get(courseId),
    ]);
    lessons.value  = lessonsRes.data;
    courseName.value = courseRes.data.title;
  } finally {
    loading.value = false;
  }
});
</script>

<style scoped>
.section-label { display: flex; align-items: center; }
</style>
