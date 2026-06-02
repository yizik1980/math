import { useSignal } from '@preact/signals-react';
import { useSignals } from '@preact/signals-react/runtime';
import { KaTeX } from '../../utils/katex.jsx';
import { submitAnswer, nextQuestion } from '../../signals/appSignals.js';

export function MultipleChoice({ question }) {
  useSignals();
  const selected = useSignal(null);
  const revealed = useSignal(false);

  function handleSelect(option) {
    if (revealed.value) return;
    selected.value = option;
    revealed.value = true;
    const isCorrect = option === question.answer;
    submitAnswer(question.id, option, isCorrect);
  }

  const selected$ = selected.value;
  const revealed$ = revealed.value;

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

      <div className="options-grid">
        {question.options.map((option, i) => {
          const isSelected = selected$ === option;
          const isCorrect = option === question.answer;
          let cls = 'option-btn';
          if (revealed$) {
            if (isCorrect) cls += ' correct';
            else if (isSelected && !isCorrect) cls += ' wrong';
            else cls += ' dimmed';
          }
          return (
            <button key={i} className={cls} onClick={() => handleSelect(option)} disabled={revealed$}>
              <span className="option-letter">{String.fromCharCode(65 + i)}</span>
              <span className="option-text">{option}</span>
              {revealed$ && isCorrect && <span className="option-icon">✓</span>}
              {revealed$ && isSelected && !isCorrect && <span className="option-icon">✗</span>}
            </button>
          );
        })}
      </div>

      {revealed$ && (
        <div className={`explanation ${selected$ === question.answer ? 'explanation-correct' : 'explanation-wrong'}`}>
          <strong>{selected$ === question.answer ? '✓ נכון!' : '✗ לא נכון'}</strong>
          <p>{question.explanation}</p>
          <button className="next-btn" onClick={() => nextQuestion()}>
            שאלה הבאה ←
          </button>
        </div>
      )}
    </div>
  );
}
