import { useEffect, useState } from 'react';

const authHeader = () => ({ Authorization: `Bearer ${localStorage.getItem('token')}` });

export default function Assessments() {
  const [items, setItems] = useState([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    fetch('/api/assessments', { headers: authHeader() })
      .then((res) => res.json())
      .then((data) => setItems(Array.isArray(data) ? data : []))
      .catch(() => setItems([]))
      .finally(() => setLoaded(true));
  }, []);

  return (
    <div className="stack">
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
            <span className={item.passed ? 'chip status-shortlisted' : 'chip'}>
              {item.passed ? 'Verified' : item.best !== null ? 'Not passed yet' : 'Not taken'}
            </span>
          </div>
        </article>
      ))}
    </div>
  );
}
