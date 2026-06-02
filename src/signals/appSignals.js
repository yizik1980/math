import { signal, computed, effect } from '@preact/signals-react';

export const currentView = signal('home'); // 'home' | 'quiz' | 'results'

export const selectedGrade = signal('all');
export const selectedTopic = signal('all');
export const selectedType = signal('all');

export const questions = signal([]);
export const currentIndex = signal(0);
export const answers = signal({});
export const score = signal(0);
export const streak = signal(0);
export const bestStreak = signal(0);

export const currentQuestion = computed(() => questions.value[currentIndex.value] ?? null);
export const totalQuestions = computed(() => questions.value.length);
export const progress = computed(() =>
  totalQuestions.value ? (currentIndex.value / totalQuestions.value) * 100 : 0
);
export const isLastQuestion = computed(() => currentIndex.value >= totalQuestions.value - 1);

export const correctCount = computed(() =>
  Object.values(answers.value).filter((a) => a.correct).length
);
export const incorrectCount = computed(() =>
  Object.values(answers.value).filter((a) => !a.correct).length
);

export function submitAnswer(questionId, userAnswer, isCorrect) {
  answers.value = {
    ...answers.value,
    [questionId]: { userAnswer, correct: isCorrect, timestamp: Date.now() },
  };
  if (isCorrect) {
    score.value += 10;
    streak.value += 1;
    if (streak.value > bestStreak.value) bestStreak.value = streak.value;
  } else {
    streak.value = 0;
  }
}

export function nextQuestion() {
  if (!isLastQuestion.value) {
    currentIndex.value += 1;
  } else {
    currentView.value = 'results';
  }
}

export function startQuiz(filteredQuestions) {
  const shuffled = [...filteredQuestions].sort(() => Math.random() - 0.5);
  questions.value = shuffled.slice(0, 20);
  currentIndex.value = 0;
  answers.value = {};
  score.value = 0;
  streak.value = 0;
  currentView.value = 'quiz';
}

export function resetQuiz() {
  currentView.value = 'home';
  questions.value = [];
  currentIndex.value = 0;
  answers.value = {};
  score.value = 0;
  streak.value = 0;
}
