export default function Results({ result, onRetake, onBack }) {
  const { passed, skill, score, total, percent, pass_percent, wait_seconds } = result;
  const wait = Math.ceil((wait_seconds || 0) / 60);

  return (
    <div className={`post-card result ${passed ? 'pass' : 'fail'}`}>
      <div className="ring">{percent}%</div>
      <h3>{passed ? `${skill} is now verified` : 'Not passed this time'}</h3>
      <p>You answered {score} of {total} correctly. The pass mark is {pass_percent}%.</p>
      <p>
        {passed
          ? 'The skill was added to your profile with a verified badge.'
          : `You can retake this assessment in ${wait} minutes. Use the time to review the topic.`}
      </p>
      <div className="actions">
        <button type="button" onClick={onBack}>Back to assessments</button>
        {wait === 0 && <button type="button" className="btn-outline" onClick={onRetake}>Retake</button>}
      </div>
    </div>
  );
}
