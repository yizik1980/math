import { useSignals } from '@preact/signals-react/runtime';
import {
  currentQuestion,
  currentIndex,
  totalQuestions,
  progress,
  score,
  streak,
  answers,
  resetQuiz,
} from '../signals/appSignals.js';
import { MultipleChoice } from './questions/MultipleChoice.jsx';
import { FillIn } from './questions/FillIn.jsx';
import { CanvasQuestion } from './questions/CanvasQuestion.jsx';
import { GRADE_LABELS, TOPIC_LABELS, TYPE_LABELS } from '../data/index.js';

function QuestionTypeIcon({ type }) {
  if (type === 'multiple-choice') return <span title="בחירה מרובה">⊙</span>;
  if (type === 'fill-in') return <span title="מילוי ערכים">✏</span>;
  return <span title="ויזואלי">◫</span>;
}

export function Quiz() {
  useSignals();
  const q = currentQuestion.value;
  const idx = currentIndex.value;
  const total = totalQuestions.value;
  const prog = progress.value;
  const s = score.value;
  const st = streak.value;
  const answered = Object.keys(answers.value).length;

  if (!q) return null;

  const isAnswered = !!answers.value[q.id];

  return (
    <div className="quiz-page">
      {/* Header bar */}
      <div className="quiz-topbar">
        <button className="quit-btn" onClick={resetQuiz}>← יציאה</button>
        <div className="quiz-meta">
          <span className="meta-badge meta-grade">{GRADE_LABELS[q.grade]}</span>
          <span className="meta-badge meta-topic">{TOPIC_LABELS[q.topic]}</span>
          <span className="meta-badge meta-type">
            <QuestionTypeIcon type={q.type} />
            {TYPE_LABELS[q.type]}
          </span>
        </div>
        <div className="quiz-scores">
          {st > 1 && <span className="streak-badge">🔥 {st}</span>}
          <span className="score-badge">⭐ {s}</span>
        </div>
      </div>

      {/* Progress */}
      <div className="progress-container">
        <div className="progress-text">
          שאלה {idx + 1} מתוך {total}
        </div>
        <div className="progress-bar">
          <div className="progress-fill" style={{ width: `${prog}%` }} />
        </div>
        <div className="progress-answered">{answered} ענויות</div>
      </div>

      {/* Question card */}
      <div className="question-card">
        {q.type === 'multiple-choice' && <MultipleChoice key={q.id} question={q} />}
        {q.type === 'fill-in' && <FillIn key={q.id} question={q} />}
        {q.type === 'canvas' && <CanvasQuestion key={q.id} question={q} />}
      </div>
    </div>
  );
}
