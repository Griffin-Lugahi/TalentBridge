INSERT INTO assessments (skill_id, title)
SELECT id, name || ' fundamentals' FROM skills WHERE name IN ('Node.js', 'CSS', 'HTML', 'Git')
ON CONFLICT (skill_id) DO NOTHING;

-- Reload the questions so this file can be run again safely
DELETE FROM questions WHERE assessment_id IN (
  SELECT a.id FROM assessments a JOIN skills s ON s.id = a.skill_id
  WHERE s.name IN ('Node.js', 'CSS', 'HTML', 'Git')
);

INSERT INTO questions (assessment_id, prompt, options, correct_index)
SELECT a.id, v.prompt, v.options, v.correct_index
FROM assessments a
JOIN skills s ON s.id = a.skill_id
JOIN (VALUES
  ('Node.js', 'Which module system is used with the import keyword?', ARRAY['CommonJS', 'ES modules', 'AMD', 'UMD'], 1),
  ('Node.js', 'Which file lists the dependencies and scripts of a Node.js project?', ARRAY['package.json', 'index.html', '.env', 'node_modules'], 0),
  ('Node.js', 'What does the event loop do?', ARRAY['Compiles code to machine language', 'Runs queued callbacks while Node stays non-blocking', 'Manages file permissions', 'Restarts crashed processes'], 1),
  ('Node.js', 'Where are environment variables available in Node.js?', ARRAY['process.env', 'global.env', 'window.env', 'node.env'], 0),
  ('Node.js', 'Which statement about await is true?', ARRAY['It can be used inside an async function or at the top level of an ES module', 'It blocks the whole process until finished', 'It makes async functions return plain values', 'It removes the need for error handling'], 0),
  ('CSS', 'Which property changes the text colour?', ARRAY['font-color', 'color', 'text-color', 'foreground'], 1),
  ('CSS', 'What does display: flex do?', ARRAY['Makes the element a flexible container for its children', 'Hides the element', 'Floats the element to the left', 'Turns on animations'], 0),
  ('CSS', 'Which selector targets elements with the class card?', ARRAY['#card', '.card', 'card', '*card'], 1),
  ('CSS', 'In the box model, which layer is outermost?', ARRAY['padding', 'content', 'border', 'margin'], 3),
  ('CSS', 'What does position: sticky do?', ARRAY['Fixes an element to the page forever', 'Keeps the element in the flow until a scroll offset, then sticks it', 'Removes the element from the flow', 'Centres the element'], 1),
  ('HTML', 'Which tag makes the largest heading?', ARRAY['<h6>', '<head>', '<h1>', '<title>'], 2),
  ('HTML', 'Which attribute gives an image a text alternative?', ARRAY['alt', 'title', 'src', 'href'], 0),
  ('HTML', 'Which element holds navigation links?', ARRAY['<nav>', '<footer>', '<aside>', '<section>'], 0),
  ('HTML', 'What does a label element do in a form?', ARRAY['Describes an input and focuses it when clicked', 'Submits the form', 'Validates the input', 'Styles the input'], 0),
  ('HTML', 'Which tag creates a hyperlink?', ARRAY['<link>', '<a>', '<href>', '<url>'], 1),
  ('Git', 'Which command records staged changes in the history?', ARRAY['git add', 'git commit', 'git push', 'git fetch'], 1),
  ('Git', 'What does git clone do?', ARRAY['Copies a remote repository to your computer', 'Deletes a branch', 'Merges two branches', 'Undoes the last commit'], 0),
  ('Git', 'Which command sends local commits to a remote?', ARRAY['git pull', 'git push', 'git stash', 'git status'], 1),
  ('Git', 'What does git status show?', ARRAY['The state of your working directory and staged changes', 'Only the remote URL', 'All past commits in detail', 'The list of contributors'], 0),
  ('Git', 'Which command creates and switches to a new branch?', ARRAY['git branch -d name', 'git checkout -b name', 'git merge name', 'git reset name'], 1)
) AS v(skill, prompt, options, correct_index) ON v.skill = s.name;
