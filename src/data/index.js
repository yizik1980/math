import { algebraQuestions } from './algebra.js';
import { calculusQuestions } from './calculus.js';
import { geometryQuestions } from './geometry.js';
import { trigonometryQuestions } from './trigonometry.js';

export const ALL_QUESTIONS = [
  ...algebraQuestions,
  ...calculusQuestions,
  ...geometryQuestions,
  ...trigonometryQuestions,
];

export const GRADE_LABELS = {
  '7': 'כיתה ז׳',
  '8': 'כיתה ח׳',
  '9': 'כיתה ט׳',
  '10': 'כיתה י׳',
  '11': 'כיתה י״א',
  '12': 'כיתה י״ב',
  university: 'אוניברסיטה',
};

export const TOPIC_LABELS = {
  algebra: 'אלגברה',
  calculus: 'חדו"א',
  geometry: 'גיאומטריה',
  trigonometry: 'טריגונומטריה',
};

export const TYPE_LABELS = {
  'multiple-choice': 'בחירה מרובה',
  'fill-in': 'מילוי ערכים',
  canvas: 'ויזואלי',
};

export const GRADE_ORDER = ['7', '8', '9', '10', '11', '12', 'university'];

export function filterQuestions({ grade = 'all', topic = 'all', type = 'all' }) {
  return ALL_QUESTIONS.filter((q) => {
    if (grade !== 'all' && q.grade !== grade) return false;
    if (topic !== 'all' && q.topic !== topic) return false;
    if (type !== 'all' && q.type !== type) return false;
    return true;
  });
}
