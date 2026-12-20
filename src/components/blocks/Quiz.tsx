import { useState } from 'react';

interface Question {
  q: string;
  options: string[];
  answer: number;
  explain: string;
}

export function Quiz({ questions }: { questions: Question[] }) {
  const [picked, setPicked] = useState<Record<number, number>>({});

  const answered = Object.keys(picked).length;
  const correct = questions.reduce((acc, q, i) => acc + (picked[i] === q.answer ? 1 : 0), 0);

  return (
    <div className="quiz">
      <div className="quiz-score">
        <span className="quiz-score-value">{correct}</span>
        <span className="quiz-score-label">correct of {questions.length} answered ({answered}/{questions.length})</span>
      </div>
      <div className="quiz-grid">
        {questions.map((q, qi) => {
          const pick = picked[qi];
          return (
            <div key={qi} className="quiz-card">
              <div className="quiz-q">
                <span className="quiz-num">{String(qi + 1).padStart(2, '0')}</span>
                {q.q}
              </div>
              <div className="quiz-options">
                {q.options.map((o, oi) => {
                  const isPicked = pick === oi;
                  const isCorrect = q.answer === oi;
                  const cls =
                    pick === undefined
                      ? ''
                      : isCorrect
                        ? 'opt-correct'
                        : isPicked
                          ? 'opt-wrong'
                          : 'opt-dim';
                  return (
                    <button
                      key={oi}
                      type="button"
                      className={`quiz-opt ${cls}`}
                      onClick={() => setPicked((p) => ({ ...p, [qi]: oi }))}
                      disabled={pick !== undefined}
                    >
                      <span className="opt-letter">{String.fromCharCode(65 + oi)}</span>
                      {o}
                    </button>
                  );
                })}
              </div>
              {pick !== undefined && (
                <div className={`quiz-explain ${pick === q.answer ? 'good' : 'bad'}`}>
                  {pick === q.answer ? 'Correct. ' : 'Not quite. '}
                  {q.explain}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
