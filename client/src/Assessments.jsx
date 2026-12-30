import { useCallback, useEffect, useState } from 'react';
import Quiz from './Quiz.jsx';

const authHeader = () => ({ Authorization: `Bearer ${localStorage.getItem('token')}` });

export default function Assessments() {
  const [items, setItems] = useState([]);
  const [loaded, setLoaded] = useState(false);
  const [taking, setTaking] = useState(null);
  const [result, setResult] = useState(null);

  const load = useCallback(() => {
    fetch('/api/assessments', { headers: authHeader() })
      .then((res) => res.json())
      .then((data) => setItems(Array.isArray(data) ? data : []))
      .catch(() => setItems([]))
      .finally(() => setLoaded(true));
  }, []);

  useEffect(load, [load]);

  function finished(data) {
    setResult({ ...data, skill: items.find((item) => item.id === taking)?.skill });
    setTaking(null);
    load();
  }

  if (taking) {
    return <Quiz assessmentId={taking} onDone={finished} onCancel={() => setTaking(null)} />;
  }

  return (
    <div className="stack">
      {result && (
        <div className={result.passed ? 'post-card result pass' : 'post-card result fail'}>
          <h3>{result.passed ? `Passed: ${result.skill} is now verified` : `Not passed this time`}</h3>
          <p>You scored {result.score} of {result.total} ({result.percent}%). The pass mark is {result.pass_percent}%.</p>
        </div>
      )}
      <p className="meta">
        Pass an assessment to add the skill to your profile with a verified badge.
        Employers see it next to your name.
      </p>
      {loaded && items.length === 0 && <p>No assessments are available yet</p>}
      {items.map((item) => (
        <article key={item.id} className="post-card">
          <div className="post-head">
            <div>
              <h3>{item.skill}</h3>
              <p>
                {item.questions} questions · pass mark {item.pass_percent}%
                {item.best !== null && ` · best score ${item.best}%`}
              </p>
            </div>
            <div className="actions">
              <span className={item.passed ? 'chip status-shortlisted' : 'chip'}>
                {item.passed ? 'Verified' : item.best !== null ? 'Not passed yet' : 'Not taken'}
              </span>
              <button type="button" className="btn-sm" onClick={() => { setResult(null); setTaking(item.id); }}>
                {item.best !== null ? 'Retake' : 'Start'}
              </button>
            </div>
          </div>
        </article>
      ))}
    </div>
  );
}
