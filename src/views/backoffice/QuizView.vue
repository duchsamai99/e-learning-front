<template>
  <div>
    <!-- Header -->
    <div class="d-flex align-center justify-space-between mb-2">
      <div>
        <h1 class="text-h5 font-weight-bold">Quiz Builder</h1>
        <p class="text-grey text-body-2 mt-1">{{ courseName }}</p>
      </div>
    </div>

    <!-- No quiz yet -->
    <template v-if="!quiz && !loading">
      <v-card variant="outlined" rounded="lg" class="text-center pa-10">
        <v-icon icon="mdi-help-circle-outline" size="72" color="grey-lighten-1" />
        <h2 class="text-h6 mt-4 mb-2">No quiz yet</h2>
        <p class="text-grey mb-6">Create a quiz that students must pass to earn a certificate.</p>
        <v-btn color="primary" prepend-icon="mdi-plus" @click="openQuizDialog()">Create Quiz</v-btn>
      </v-card>
    </template>

    <template v-else-if="quiz">
      <!-- Quiz settings card -->
      <v-card rounded="lg" class="mb-6">
        <v-card-text class="pa-5">
          <div class="d-flex align-center justify-space-between flex-wrap" style="gap:12px">
            <div>
              <div class="text-h6 font-weight-bold">{{ quiz.title }}</div>
              <div class="text-body-2 text-grey mt-1">{{ quiz.description }}</div>
            </div>
            <div class="d-flex align-center flex-wrap" style="gap:8px">
              <v-chip color="primary" variant="tonal" prepend-icon="mdi-trophy">
                Passing Score: {{ quiz.passing_score }}%
              </v-chip>
              <v-chip v-if="quiz.time_limit" color="orange" variant="tonal" prepend-icon="mdi-clock">
                {{ quiz.time_limit }} min limit
              </v-chip>
              <v-chip color="success" variant="tonal" prepend-icon="mdi-help">
                {{ quiz.questions?.length || 0 }} questions
              </v-chip>
              <v-btn size="small" variant="outlined" prepend-icon="mdi-pencil" @click="openQuizDialog(quiz)">
                Edit Settings
              </v-btn>
              <v-btn size="small" variant="outlined" color="error" prepend-icon="mdi-delete" @click="deleteQuiz">
                Delete Quiz
              </v-btn>
            </div>
          </div>
        </v-card-text>
      </v-card>

      <!-- Questions -->
      <div class="d-flex align-center justify-space-between mb-4">
        <h2 class="text-h6 font-weight-bold">Questions</h2>
        <v-btn color="primary" prepend-icon="mdi-plus" @click="openQuestionDialog()">Add Question</v-btn>
      </div>

      <div v-if="!quiz.questions?.length" class="text-center pa-8 text-grey">
        <v-icon icon="mdi-help-box-outline" size="48" class="mb-2" />
        <p>No questions yet. Add your first question.</p>
      </div>

      <v-card v-for="(q, idx) in quiz.questions" :key="q.id" rounded="lg" class="mb-4" variant="outlined">
        <v-card-text class="pa-4">
          <div class="d-flex align-start justify-space-between" style="gap:12px">
            <div class="flex-grow-1">
              <div class="d-flex align-center mb-3" style="gap:8px">
                <v-avatar color="primary" size="28" class="font-weight-bold text-caption">{{ idx + 1 }}</v-avatar>
                <span class="font-weight-medium text-body-1">{{ q.question }}</span>
                <v-chip size="x-small" variant="tonal" :color="q.question_type === 'multiple' ? 'deep-purple' : 'primary'">
                  {{ q.question_type === 'multiple' ? 'Multiple Choice' : 'Single Choice' }}
                </v-chip>
              </div>
              <div class="d-flex flex-wrap" style="gap:8px">
                <v-chip
                  v-for="opt in q.options"
                  :key="opt.id"
                  :color="opt.is_correct ? 'success' : 'default'"
                  :variant="opt.is_correct ? 'tonal' : 'outlined'"
                  size="small"
                  :prepend-icon="opt.is_correct ? 'mdi-check-circle' : 'mdi-circle-outline'"
                >
                  {{ opt.option_text }}
                </v-chip>
              </div>
            </div>
            <div class="d-flex flex-column" style="gap:4px">
              <v-btn icon size="small" variant="text" color="primary" @click="openQuestionDialog(q)">
                <v-icon>mdi-pencil</v-icon>
              </v-btn>
              <v-btn icon size="small" variant="text" color="error" @click="deleteQuestion(q.id)">
                <v-icon>mdi-delete</v-icon>
              </v-btn>
            </div>
          </div>
        </v-card-text>
      </v-card>
    </template>

    <!-- Loading -->
    <div v-else class="text-center pa-12">
      <v-progress-circular indeterminate color="primary" />
    </div>

    <!-- ── Quiz Settings Dialog ── -->
    <v-dialog v-model="quizDialog" max-width="520" persistent>
      <v-card>
        <v-card-title class="pa-4 pb-0">
          <v-icon icon="mdi-help-circle" color="primary" class="mr-2" />
          {{ editingQuiz ? 'Edit Quiz Settings' : 'Create Quiz' }}
        </v-card-title>
        <v-divider class="mt-3" />
        <v-card-text class="pa-5">
          <v-form ref="quizFormRef">
            <v-text-field v-model="quizForm.title" label="Quiz Title" variant="outlined"
              :rules="[r => !!r || 'Required']" class="mb-3" />
            <v-textarea v-model="quizForm.description" label="Description (optional)"
              variant="outlined" rows="2" class="mb-3" />
            <v-row>
              <v-col cols="6">
                <v-text-field v-model.number="quizForm.passing_score" label="Passing Score (%)"
                  type="number" min="1" max="100" variant="outlined"
                  hint="e.g. 70 means 70%" persistent-hint
                  :rules="[r => (r >= 1 && r <= 100) || '1–100']" />
              </v-col>
              <v-col cols="6">
                <v-text-field v-model.number="quizForm.time_limit" label="Time Limit (min)"
                  type="number" min="0" variant="outlined"
                  hint="0 = no limit" persistent-hint />
              </v-col>
            </v-row>
          </v-form>
        </v-card-text>
        <v-divider />
        <v-card-actions class="pa-4">
          <v-spacer />
          <v-btn variant="text" @click="quizDialog = false">Cancel</v-btn>
          <v-btn color="primary" :loading="savingQuiz" @click="saveQuiz">Save</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <!-- ── Question Dialog ── -->
    <v-dialog v-model="questionDialog" max-width="600" persistent scrollable>
      <v-card>
        <v-card-title class="pa-4 pb-0">
          <v-icon icon="mdi-help-box" color="primary" class="mr-2" />
          {{ editingQuestion ? 'Edit Question' : 'New Question' }}
        </v-card-title>
        <v-divider class="mt-3" />
        <v-card-text class="pa-5" style="max-height:70vh">
          <v-form ref="questionFormRef">
            <v-select
              v-model="questionForm.question_type"
              label="Question Template"
              :items="questionTypes"
              variant="outlined"
              class="mb-3"
              @update:model-value="normalizeCorrectAnswers"
            />
            <v-textarea v-model="questionForm.question" label="Question" variant="outlined" rows="3"
              :rules="[r => !!r || 'Required']" class="mb-5" auto-grow />

            <div class="d-flex align-center justify-space-between mb-3">
              <span class="text-body-2 font-weight-bold">Answer Options</span>
              <v-btn size="small" variant="tonal" color="primary" prepend-icon="mdi-plus"
                @click="addOption">Add Option</v-btn>
            </div>

            <v-alert v-if="questionForm.options.length < 2" type="warning" variant="tonal" density="compact" class="mb-3">
              Add at least 2 options
            </v-alert>
            <v-alert v-if="!questionForm.options.some(o => o.is_correct)" type="error" variant="tonal" density="compact" class="mb-3">
              Mark at least one correct answer
            </v-alert>

            <div v-for="(opt, i) in questionForm.options" :key="i"
              class="d-flex align-center mb-2" style="gap:10px">
              <v-checkbox
                v-model="opt.is_correct"
                density="compact"
                hide-details
                color="success"
                :title="'Mark as correct'"
                @update:model-value="markCorrect(i)"
              />
              <v-text-field
                v-model="opt.option_text"
                :label="`Option ${i + 1}`"
                variant="outlined"
                density="compact"
                hide-details
                :rules="[r => !!r || 'Required']"
                class="flex-grow-1"
              />
              <v-btn icon size="small" variant="text" color="error"
                :disabled="questionForm.options.length <= 2"
                @click="questionForm.options.splice(i, 1)">
                <v-icon>mdi-close</v-icon>
              </v-btn>
            </div>

            <p class="text-caption text-grey mt-2">
              <v-icon size="14">mdi-information-outline</v-icon>
              {{ questionForm.question_type === 'single'
                ? 'Select exactly one correct answer'
                : 'Select every correct answer' }}
            </p>
          </v-form>
        </v-card-text>
        <v-divider />
        <v-card-actions class="pa-4">
          <v-spacer />
          <v-btn variant="text" @click="questionDialog = false">Cancel</v-btn>
          <v-btn color="primary" :loading="savingQuestion" @click="saveQuestion">Save Question</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <v-snackbar v-model="snackbar.show" :color="snackbar.color" timeout="3000" location="top">
      {{ snackbar.text }}
    </v-snackbar>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useRoute } from 'vue-router';
import { quizApi, coursesApi } from '@/api';

const route     = useRoute();
const courseId  = route.params.id;
const courseName = ref('');
const quiz      = ref(null);
const loading   = ref(true);
const snackbar  = ref({ show: false, text: '', color: 'success' });

// Quiz dialog
const quizDialog   = ref(false);
const editingQuiz  = ref(false);
const savingQuiz   = ref(false);
const quizFormRef  = ref();
const quizForm     = ref({ title: '', description: '', passing_score: 70, time_limit: 0 });

// Question dialog
const questionDialog   = ref(false);
const editingQuestion  = ref(null);
const savingQuestion   = ref(false);
const questionFormRef  = ref();
const questionTypes = [
  { title: 'Single Choice', value: 'single' },
  { title: 'Multiple Choice', value: 'multiple' },
];
const questionForm     = ref({ question: '', question_type: 'single', options: [
  { option_text: '', is_correct: false },
  { option_text: '', is_correct: false },
] });

function notify(text, color = 'success') { snackbar.value = { show: true, text, color }; }

async function load() {
  loading.value = true;
  try {
    const [qRes, cRes] = await Promise.all([
      quizApi.byCourse(courseId),
      coursesApi.get(courseId),
    ]);
    quiz.value      = qRes.data;
    courseName.value = cRes.data.title;
  } finally { loading.value = false; }
}

// ── Quiz ─────────────────────────────────────────────────────────────────────
function openQuizDialog(existing = null) {
  editingQuiz.value = !!existing;
  quizForm.value = existing
    ? { title: existing.title, description: existing.description || '', passing_score: existing.passing_score, time_limit: existing.time_limit }
    : { title: '', description: '', passing_score: 70, time_limit: 0 };
  quizDialog.value = true;
}

async function saveQuiz() {
  const { valid } = await quizFormRef.value.validate();
  if (!valid) return;
  savingQuiz.value = true;
  try {
    if (editingQuiz.value) {
      await quizApi.update(quiz.value.id, quizForm.value);
      notify('Quiz settings updated!');
    } else {
      await quizApi.create({ ...quizForm.value, course_id: Number(courseId) });
      notify('Quiz created!');
    }
    quizDialog.value = false;
    await load();
  } catch (err) {
    notify(err.response?.data?.message || 'Failed to save quiz', 'error');
  } finally { savingQuiz.value = false; }
}

async function deleteQuiz() {
  if (!confirm('Delete this quiz? All questions and attempts will be removed.')) return;
  await quizApi.remove(quiz.value.id);
  quiz.value = null;
  notify('Quiz deleted');
}

// ── Questions ────────────────────────────────────────────────────────────────
function openQuestionDialog(existing = null) {
  editingQuestion.value = existing;
  questionForm.value = existing
    ? {
        question: existing.question,
        question_type: existing.question_type || 'single',
        options: existing.options.map(o => ({ option_text: o.option_text, is_correct: o.is_correct })),
      }
    : { question: '', question_type: 'single', options: [
        { option_text: '', is_correct: false },
        { option_text: '', is_correct: false },
        { option_text: '', is_correct: false },
        { option_text: '', is_correct: false },
      ] };
  questionDialog.value = true;
}

function addOption() {
  questionForm.value.options.push({ option_text: '', is_correct: false });
}

function normalizeCorrectAnswers() {
  if (questionForm.value.question_type !== 'single') return;
  const firstCorrect = questionForm.value.options.findIndex(o => o.is_correct);
  questionForm.value.options.forEach((o, i) => { o.is_correct = i === firstCorrect; });
}

function markCorrect(index) {
  if (questionForm.value.question_type !== 'single' || !questionForm.value.options[index].is_correct) return;
  questionForm.value.options.forEach((o, i) => { o.is_correct = i === index; });
}

async function saveQuestion() {
  const { valid } = await questionFormRef.value.validate();
  if (!valid) return;
  if (questionForm.value.options.length < 2) return notify('At least 2 options required', 'error');
  if (!questionForm.value.options.some(o => o.is_correct)) return notify('Mark at least one correct answer', 'error');
  if (questionForm.value.question_type === 'single' && questionForm.value.options.filter(o => o.is_correct).length !== 1) {
    return notify('Single choice requires exactly one correct answer', 'error');
  }

  savingQuestion.value = true;
  try {
    if (editingQuestion.value) {
      await quizApi.updateQuestion(editingQuestion.value.id, questionForm.value);
      notify('Question updated!');
    } else {
      await quizApi.addQuestion(quiz.value.id, {
        ...questionForm.value,
        order_index: quiz.value.questions?.length || 0,
      });
      notify('Question added!');
    }
    questionDialog.value = false;
    await load();
  } catch (err) {
    notify(err.response?.data?.message || 'Failed to save question', 'error');
  } finally { savingQuestion.value = false; }
}

async function deleteQuestion(qId) {
  if (!confirm('Delete this question?')) return;
  await quizApi.deleteQuestion(qId);
  notify('Question deleted');
  await load();
}

onMounted(load);
</script>
