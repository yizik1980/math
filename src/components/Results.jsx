import { useSignals } from '@preact/signals-react/runtime';
import {
  score,
  correctCount,
  incorrectCount,
  totalQuestions,
  bestStreak,
  questions,
  answers,
  resetQuiz,
  startQuiz,
} from '../signals/appSignals.js';
import { KaTeX } from '../utils/katex.jsx';
import { GRADE_LABELS, TOPIC_LABELS } from '../data/index.js';

function ScoreCircle({ pct }) {
  const r = 54;
  const circ = 2 * Math.PI * r;
  const dash = circ * (pct / 100);
  const color = pct >= 80 ? '#10b981' : pct >= 60 ? '#f59e0b' : '#ef4444';
  return (
    <svg width="130" height="130" viewBox="0 0 130 130">
      <circle cx="65" cy="65" r={r} fill="none" stroke="#e2e8f0" strokeWidth="10" />
      <circle
        cx="65" cy="65" r={r} fill="none"
        stroke={color} strokeWidth="10"
        strokeDasharray={`${dash} ${circ}`}
        strokeLinecap="round"
        transform="rotate(-90 65 65)"
      />
      <text x="65" y="62" textAnchor="middle" fontSize="22" fontWeight="700" fill={color}>
        {pct}%
      </text>
      <text x="65" y="80" textAnchor="middle" fontSize="12" fill="#64748b">ציון</text>
    </svg>
  );
}

export function Results() {
  useSignals();
  const s = score.value;
  const correct = correctCount.value;
  const total = totalQuestions.value;
  const pct = total ? Math.round((correct / total) * 100) : 0;
  const bs = bestStreak.value;
  const qs = questions.value;
  const ans = answers.value;

  const msg =
    pct === 100 ? 'מושלם! 🌟 כל התשובות נכונות!'
    : pct >= 80 ? 'מצוין! עבודה טובה מאוד!'
    : pct >= 60 ? 'כל הכבוד! יש מקום לשיפור.'
    : 'המשך להתאמן, אתה בדרך הנכונה!';

  function retryWrong() {
    const wrongQs = qs.filter((q) => ans[q.id] && !ans[q.id].correct);
    if (wrongQs.length > 0) startQuiz(wrongQs);
  }

  const wrongCount = qs.filter((q) => ans[q.id] && !ans[q.id].correct).length;

  return (
    <div className="results-page">
      <div className="results-hero">
        <h2>{msg}</h2>
        <div className="results-circle">
          <ScoreCircle pct={pct} />
        </div>
        <div className="results-stats">
          <div className="rstat">
            <span className="rstat-num correct-num">{correct}</span>
            <span className="rstat-label">נכונות</span>
          </div>
          <div className="rstat">
            <span className="rstat-num wrong-num">{total - correct}</span>
            <span className="rstat-label">שגויות</span>
          </div>
          <div className="rstat">
            <span className="rstat-num score-num">{s}</span>
            <span className="rstat-label">נקודות</span>
          </div>
          <div className="rstat">
            <span className="rstat-num streak-num">{bs}</span>
            <span className="rstat-label">רצף מקסימלי</span>
          </div>
        </div>
      </div>

      <div className="results-actions">
        <button className="action-btn action-primary" onClick={resetQuiz}>
          ← חזור לדף הבית
        </button>
        {wrongCount > 0 && (
          <button className="action-btn action-retry" onClick={retryWrong}>
            תרגל שגויות ({wrongCount})
          </button>
        )}
      </div>

      <div className="review-section">
        <h3>סקירת שאלות</h3>
        <div className="review-list">
          {qs.map((q, i) => {
            const a = ans[q.id];
            return (
              <div key={q.id} className={`review-item ${a?.correct ? 'review-correct' : 'review-wrong'}`}>
                <div className="review-header">
                  <span className="review-num">{i + 1}</span>
                  <span className={`review-status ${a?.correct ? 'status-ok' : 'status-fail'}`}>
                    {a?.correct ? '✓' : '✗'}
                  </span>
                  <span className="review-badges">
                    <span className="meta-badge meta-grade">{GRADE_LABELS[q.grade]}</span>
                    <span className="meta-badge meta-topic">{TOPIC_LABELS[q.topic]}</span>
                  </span>
                </div>
                <p className="review-q">{q.question}</p>
                {q.latex && (
                  <div className="review-latex">
                    <KaTeX latex={q.latex} display />
                  </div>
                )}
                <p className="review-exp">💡 {q.explanation}</p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
