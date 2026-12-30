import { useEffect, useState } from 'react';

const authHeader = () => ({ Authorization: `Bearer ${localStorage.getItem('token')}` });

export default function Quiz({ assessmentId, onDone, onCancel }) {
  const [quiz, setQuiz] = useState(null);
  const [answers, setAnswers] = useState({});
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetch(`/api/assessments/${assessmentId}/questions`, { headers: authHeader() })
      .then((res) => res.json())
      .then((data) => (data.questions ? setQuiz(data) : setError(data.error || 'Could not load the quiz')))
      .catch(() => setError('Could not load the quiz'));
  }, [assessmentId]);

  async function submit() {
    setSubmitting(true);
    setError('');
    try {
      const res = await fetch(`/api/assessments/${assessmentId}/submit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...authHeader() },
        body: JSON.stringify({ answers }),
      });
      const data = await res.json();
      if (res.ok) onDone(data);
      else setError(data.error);
    } catch {
      setError('Could not submit your answers');
    }
    setSubmitting(false);
  }

  if (!quiz) {
    return (
      <div className="post-card">
        <p className="meta">{error || 'Loading the quiz…'}</p>
        <button type="button" className="btn-outline" onClick={onCancel}>Back</button>
      </div>
    );
  }

  const answered = Object.keys(answers).length;

  return (
    <div className="stack">
      <div className="post-head">
        <div>
          <h3>{quiz.title}</h3>
          <p className="meta">Pass mark {quiz.pass_percent}% · {answered} of {quiz.questions.length} answered</p>
        </div>
        <button type="button" className="btn-outline" onClick={onCancel}>Cancel</button>
      </div>
      <div className="progress"><div style={{ width: `${(answered / quiz.questions.length) * 100}%` }} /></div>

      {quiz.questions.map((question, number) => (
        <fieldset key={question.id} className="question">
          <legend>{number + 1}. {question.prompt}</legend>
          {question.options.map((option, index) => (
            <label key={index} className={answers[question.id] === index ? 'option on' : 'option'}>
              <input
                type="radio"
                name={`q${question.id}`}
                checked={answers[question.id] === index}
                onChange={() => setAnswers({ ...answers, [question.id]: index })}
              />
              {option}
            </label>
          ))}
        </fieldset>
      ))}

      {error && <p className="msg err" role="alert">{error}</p>}
      <button type="button" disabled={answered < quiz.questions.length || submitting} onClick={submit}>
        {submitting ? 'Submitting…' : 'Submit answers'}
      </button>
    </div>
  );
}
