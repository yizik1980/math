import { useSignals } from '@preact/signals-react/runtime';
import { selectedGrade, selectedTopic, selectedType, startQuiz } from '../signals/appSignals.js';
import { filterQuestions, GRADE_LABELS, TOPIC_LABELS, TYPE_LABELS, GRADE_ORDER } from '../data/index.js';

export function Home() {
  useSignals();
  const grade = selectedGrade.value;
  const topic = selectedTopic.value;
  const type = selectedType.value;

  const count = filterQuestions({ grade, topic, type }).length;

  function handleStart() {
    const filtered = filterQuestions({ grade, topic, type });
    if (filtered.length === 0) return;
    startQuiz(filtered);
  }

  return (
    <div className="home-page">
      <div className="hero">
        <div className="hero-icon">∑</div>
        <h1>מרכז לימוד מתמטיקה</h1>
        <p className="hero-subtitle">מכיתה ז׳ ועד אוניברסיטה — אלגברה, חדו״א, גיאומטריה וטריגונומטריה</p>
      </div>

      <div className="filters-card">
        <h2>בחר פרמטרים</h2>

        <div className="filter-group">
          <label>כיתה / רמה</label>
          <div className="chip-row">
            <button
              className={`chip ${grade === 'all' ? 'chip-active' : ''}`}
              onClick={() => (selectedGrade.value = 'all')}
            >
              הכל
            </button>
            {GRADE_ORDER.map((g) => (
              <button
                key={g}
                className={`chip ${grade === g ? 'chip-active' : ''}`}
                onClick={() => (selectedGrade.value = g)}
              >
                {GRADE_LABELS[g]}
              </button>
            ))}
          </div>
        </div>

        <div className="filter-group">
          <label>נושא</label>
          <div className="chip-row">
            <button
              className={`chip ${topic === 'all' ? 'chip-active' : ''}`}
              onClick={() => (selectedTopic.value = 'all')}
            >
              הכל
            </button>
            {Object.entries(TOPIC_LABELS).map(([k, v]) => (
              <button
                key={k}
                className={`chip chip-topic-${k} ${topic === k ? 'chip-active' : ''}`}
                onClick={() => (selectedTopic.value = k)}
              >
                {v}
              </button>
            ))}
          </div>
        </div>

        <div className="filter-group">
          <label>סוג שאלה</label>
          <div className="chip-row">
            <button
              className={`chip ${type === 'all' ? 'chip-active' : ''}`}
              onClick={() => (selectedType.value = 'all')}
            >
              הכל
            </button>
            {Object.entries(TYPE_LABELS).map(([k, v]) => (
              <button
                key={k}
                className={`chip chip-type-${k.replace('-', '')} ${type === k ? 'chip-active' : ''}`}
                onClick={() => (selectedType.value = k)}
              >
                {v}
              </button>
            ))}
          </div>
        </div>

        <div className="start-row">
          <div className="count-badge">
            {count} שאלות זמינות
            {count > 20 && <span> · יוצגו 20 אקראיות</span>}
          </div>
          <button
            className="start-btn"
            onClick={handleStart}
            disabled={count === 0}
          >
            התחל תרגול →
          </button>
        </div>
      </div>

      <div className="stats-row">
        <div className="stat-card">
          <div className="stat-num">60+</div>
          <div className="stat-label">שאלות</div>
        </div>
        <div className="stat-card">
          <div className="stat-num">7</div>
          <div className="stat-label">רמות לימוד</div>
        </div>
        <div className="stat-card">
          <div className="stat-num">4</div>
          <div className="stat-label">נושאים</div>
        </div>
        <div className="stat-card">
          <div className="stat-num">3</div>
          <div className="stat-label">סוגי שאלות</div>
        </div>
      </div>
    </div>
  );
}
