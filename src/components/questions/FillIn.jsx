import { useSignal } from '@preact/signals-react';
import { useSignals } from '@preact/signals-react/runtime';
import { KaTeX } from '../../utils/katex.jsx';
import { submitAnswer, nextQuestion } from '../../signals/appSignals.js';

function normalize(val) {
  return val.trim().replace(/\s+/g, '').replace(/×/g, '*').toLowerCase();
}

function checkAnswer(userVal, correct) {
  const u = normalize(userVal);
  const c = normalize(correct);
  if (u === c) return true;
  // numeric comparison
  const uNum = parseFloat(u);
  const cNum = parseFloat(c);
  if (!isNaN(uNum) && !isNaN(cNum) && Math.abs(uNum - cNum) < 0.001) return true;
  return false;
}

export function FillIn({ question }) {
  useSignals();
  const values = useSignal(question.fields.map(() => ''));
  const revealed = useSignal(false);
  const allCorrect = useSignal(false);

  function handleSubmit() {
    if (revealed.value) return;
    const results = question.fields.map((f, i) => checkAnswer(values.value[i] ?? '', f.answer));
    const correct = results.every(Boolean);
    revealed.value = true;
    allCorrect.value = correct;
    submitAnswer(question.id, values.value, correct);
  }

  function handleChange(i, val) {
    const arr = [...values.value];
    arr[i] = val;
    values.value = arr;
  }

  const revealed$ = revealed.value;
  const allCorrect$ = allCorrect.value;

  return (
    <div className="question-body">
      <div className="question-text">
        <p>{question.question}</p>
        {question.latex && (
          <div className="latex-display">
            <KaTeX latex={question.latex} display />
          </div>
        )}
      </div>

      <div className="fields-container">
        {question.fields.map((field, i) => {
          const userVal = values.value[i] ?? '';
          const correct = revealed$ ? checkAnswer(userVal, field.answer) : null;
          return (
            <div key={i} className="field-row">
              <label className="field-label">{field.label}</label>
              <input
                type="text"
                value={userVal}
                onChange={(e) => handleChange(i, e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && !revealed$ && handleSubmit()}
                disabled={revealed$}
                className={`field-input ${revealed$ ? (correct ? 'input-correct' : 'input-wrong') : ''}`}
                placeholder="הכנס תשובה..."
                dir="ltr"
              />
              {revealed$ && !correct && (
                <span className="field-hint">✓ {field.answer}</span>
              )}
              {revealed$ && correct && <span className="field-check">✓</span>}
            </div>
          );
        })}
      </div>

      {!revealed$ && (
        <button className="submit-btn" onClick={handleSubmit}>
          בדוק תשובה
        </button>
      )}

      {revealed$ && (
        <div className={`explanation ${allCorrect$ ? 'explanation-correct' : 'explanation-wrong'}`}>
          <strong>{allCorrect$ ? '✓ נכון!' : '✗ לא נכון'}</strong>
          <p>{question.explanation}</p>
          <button className="next-btn" onClick={() => nextQuestion()}>
            שאלה הבאה ←
          </button>
        </div>
      )}
    </div>
  );
}
