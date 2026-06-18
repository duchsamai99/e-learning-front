<template>
  <v-container style="max-width:800px" class="py-8">

    <!-- Loading -->
    <div v-if="loading" class="text-center py-16">
      <v-progress-circular indeterminate color="primary" size="48" />
    </div>

    <!-- No quiz -->
    <v-card v-else-if="!quiz" variant="outlined" rounded="lg" class="text-center pa-12">
      <v-icon icon="mdi-help-circle-outline" size="72" color="grey-lighten-1" />
      <h2 class="text-h6 mt-4 text-grey">No quiz available for this course yet.</h2>
      <v-btn class="mt-4" :to="`/courses/${courseId}/learn`" prepend-icon="mdi-arrow-left">
        Back to Lessons
      </v-btn>
    </v-card>

    <!-- Result screen -->
    <template v-else-if="result">
      <v-card rounded="lg" elevation="4" class="text-center pa-10">
        <v-icon
          :icon="result.passed ? 'mdi-trophy' : 'mdi-close-circle'"
          :color="result.passed ? 'success' : 'error'"
          size="90"
          class="mb-4"
        />
        <h1 class="text-h4 font-weight-bold mb-2">
          {{ result.passed ? 'Congratulations! 🎉' : 'Not quite there!' }}
        </h1>
        <p class="text-h6 text-grey mb-6">
          {{ result.passed ? 'You passed the quiz!' : 'You did not reach the passing score.' }}
        </p>

        <!-- Score card -->
        <v-row justify="center" class="mb-6">
          <v-col cols="4">
            <div class="text-h3 font-weight-bold" :class="result.passed ? 'text-success' : 'text-error'">
              {{ result.score }}%
            </div>
            <div class="text-caption text-grey">Your Score</div>
          </v-col>
          <v-col cols="4">
            <div class="text-h3 font-weight-bold text-primary">{{ result.passing_score }}%</div>
            <div class="text-caption text-grey">Passing Score</div>
          </v-col>
          <v-col cols="4">
            <div class="text-h3 font-weight-bold">{{ result.correct }}/{{ result.total }}</div>
            <div class="text-caption text-grey">Correct Answers</div>
          </v-col>
        </v-row>

        <div class="d-flex justify-center flex-wrap" style="gap:12px">
          <v-btn v-if="result.passed" color="success" size="large"
            prepend-icon="mdi-certificate" :to="`/courses/${courseId}/certificate`">
            View Certificate
          </v-btn>
          <v-btn v-else color="primary" size="large"
            prepend-icon="mdi-refresh" @click="restart">
            Try Again
          </v-btn>
          <v-btn variant="outlined" :to="`/courses/${courseId}/learn`" prepend-icon="mdi-book-open">
            Back to Course
          </v-btn>
        </div>
      </v-card>
    </template>

    <!-- Quiz taking screen -->
    <template v-else>
      <!-- Header -->
      <div class="d-flex align-center mb-2" style="gap:10px">
        <v-btn icon variant="text" :to="`/courses/${courseId}/learn`" size="small">
          <v-icon>mdi-arrow-left</v-icon>
        </v-btn>
        <div class="flex-grow-1">
          <h1 class="text-h5 font-weight-bold">{{ quiz.title }}</h1>
          <p v-if="quiz.description" class="text-body-2 text-grey mt-0">{{ quiz.description }}</p>
        </div>
      </div>

      <!-- Progress + timer -->
      <div class="d-flex align-center justify-space-between mb-2">
        <span class="text-body-2 text-grey">
          Question {{ currentIdx + 1 }} of {{ quiz.questions.length }}
        </span>
        <v-chip v-if="timeLeft !== null" :color="timeLeft < 60 ? 'error' : 'primary'" variant="tonal" prepend-icon="mdi-clock">
          {{ formatTime(timeLeft) }}
        </v-chip>
      </div>
      <v-progress-linear :model-value="progress" color="primary" rounded height="6" class="mb-6" />

      <!-- Question card -->
      <v-card rounded="lg" elevation="3" class="mb-5">
        <v-card-text class="pa-6">
          <p class="text-h6 font-weight-bold mb-5">{{ currentQuestion.question }}</p>
          <v-chip size="small" variant="tonal" color="primary" class="mb-4">
            {{ currentQuestion.question_type === 'multiple' ? 'Select all correct answers' : 'Select one answer' }}
          </v-chip>

          <div class="d-flex flex-column" style="gap:10px">
            <div
              v-for="opt in currentQuestion.options"
              :key="opt.id"
              class="option-item pa-4 rounded-lg"
              :class="{ 'option-selected': isSelected(currentQuestion.id, opt.id) }"
              @click="selectAnswer(currentQuestion.id, opt.id)"
            >
              <div class="d-flex align-center" style="gap:12px">
                <div class="option-circle" :class="{ 'option-circle--selected': isSelected(currentQuestion.id, opt.id), 'option-square': currentQuestion.question_type === 'multiple' }">
                  <v-icon v-if="isSelected(currentQuestion.id, opt.id)" icon="mdi-check" size="16" color="white" />
                </div>
                <span class="text-body-1">{{ opt.option_text }}</span>
              </div>
            </div>
          </div>
        </v-card-text>
      </v-card>

      <!-- Navigation -->
      <div class="d-flex align-center justify-space-between">
        <v-btn variant="outlined" prepend-icon="mdi-arrow-left"
          :disabled="currentIdx === 0" @click="currentIdx--">
          Previous
        </v-btn>

        <div class="d-flex align-center" style="gap:6px">
          <v-avatar
            v-for="(q, i) in quiz.questions" :key="q.id"
            size="28"
            :color="hasAnswer(q.id) ? 'success' : i === currentIdx ? 'primary' : 'grey-lighten-2'"
            style="cursor:pointer"
            @click="currentIdx = i"
          >
            <span class="text-caption" :class="hasAnswer(q.id) || i === currentIdx ? 'text-white' : 'text-grey'">
              {{ i + 1 }}
            </span>
          </v-avatar>
        </div>

        <v-btn v-if="currentIdx < quiz.questions.length - 1"
          color="primary" append-icon="mdi-arrow-right" @click="currentIdx++">
          Next
        </v-btn>
        <v-btn v-else color="success" prepend-icon="mdi-send"
          :loading="submitting" :disabled="!allAnswered"
          @click="submitQuiz">
          Submit Quiz
        </v-btn>
      </div>

      <p v-if="!allAnswered" class="text-caption text-grey text-center mt-3">
        {{ unansweredCount }} question(s) unanswered
      </p>
    </template>
  </v-container>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue';
import { useRoute } from 'vue-router';
import { quizApi } from '@/api';

const route    = useRoute();
const courseId = route.params.id;
const quiz     = ref(null);
const loading  = ref(true);
const result   = ref(null);
const submitting = ref(false);
const currentIdx = ref(0);
const answers  = ref({}); // { questionId: optionId | optionId[] }
const timeLeft = ref(null);
let timer = null;

const currentQuestion = computed(() => quiz.value?.questions[currentIdx.value]);
const progress = computed(() => quiz.value ? ((currentIdx.value + 1) / quiz.value.questions.length) * 100 : 0);
const allAnswered = computed(() => quiz.value?.questions.every(q => hasAnswer(q.id)));
const unansweredCount = computed(() => quiz.value?.questions.filter(q => !hasAnswer(q.id)).length || 0);

function selectAnswer(questionId, optionId) {
  const question = quiz.value.questions.find(q => q.id === questionId);
  if (question?.question_type === 'multiple') {
    const selected = Array.isArray(answers.value[questionId]) ? answers.value[questionId] : [];
    answers.value = {
      ...answers.value,
      [questionId]: selected.includes(optionId) ? selected.filter(id => id !== optionId) : [...selected, optionId],
    };
    return;
  }
  answers.value = { ...answers.value, [questionId]: optionId };
}

function isSelected(questionId, optionId) {
  const selected = answers.value[questionId];
  return Array.isArray(selected) ? selected.includes(optionId) : selected === optionId;
}

function hasAnswer(questionId) {
  const selected = answers.value[questionId];
  return Array.isArray(selected) ? selected.length > 0 : Boolean(selected);
}

function formatTime(s) {
  const m = Math.floor(s / 60);
  const sec = s % 60;
  return `${m}:${sec.toString().padStart(2, '0')}`;
}

function startTimer(minutes) {
  timeLeft.value = minutes * 60;
  timer = setInterval(() => {
    timeLeft.value--;
    if (timeLeft.value <= 0) { clearInterval(timer); submitQuiz(); }
  }, 1000);
}

function restart() {
  result.value = null;
  answers.value = {};
  currentIdx.value = 0;
  if (quiz.value?.time_limit) startTimer(quiz.value.time_limit);
}

async function submitQuiz() {
  if (submitting.value) return;
  submitting.value = true;
  clearInterval(timer);
  try {
    const { data } = await quizApi.submit(quiz.value.id, answers.value);
    result.value = data;
  } finally {
    submitting.value = false;
  }
}

onMounted(async () => {
  try {
    const { data } = await quizApi.byCourse(courseId);
    quiz.value = data;
    if (data?.time_limit) startTimer(data.time_limit);
  } finally {
    loading.value = false;
  }
});

onUnmounted(() => clearInterval(timer));
</script>

<style scoped>
.option-item {
  border: 2px solid #e0e0e0;
  cursor: pointer;
  transition: all 0.2s;
  background: white;
}
.option-item:hover { border-color: #1976D2; background: #f0f7ff; }
.option-selected { border-color: #1976D2 !important; background: #e3f2fd !important; }

.option-circle {
  width: 24px;
  height: 24px;
  border-radius: 50%;
  border: 2px solid #bbb;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  transition: all 0.2s;
}
.option-circle--selected {
  background: #1976D2;
  border-color: #1976D2;
}
.option-square { border-radius: 5px; }
</style>
