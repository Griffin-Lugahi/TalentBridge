INSERT INTO assessments (skill_id, title)
SELECT id, name || ' fundamentals' FROM skills WHERE name IN ('JavaScript', 'React', 'SQL')
ON CONFLICT (skill_id) DO NOTHING;

-- Reload the questions so this file can be run again safely
DELETE FROM questions WHERE assessment_id IN (
  SELECT a.id FROM assessments a JOIN skills s ON s.id = a.skill_id
  WHERE s.name IN ('JavaScript', 'React', 'SQL')
);

INSERT INTO questions (assessment_id, prompt, options, correct_index)
SELECT a.id, v.prompt, v.options, v.correct_index
FROM assessments a
JOIN skills s ON s.id = a.skill_id
JOIN (VALUES
  ('JavaScript', 'Which keyword declares a block-scoped variable that can be reassigned?', ARRAY['var', 'let', 'const', 'function'], 1),
  ('JavaScript', 'What does typeof null return?', ARRAY['null', 'object', 'undefined', 'number'], 1),
  ('JavaScript', 'Which array method adds an item to the end of an array?', ARRAY['push', 'pop', 'shift', 'unshift'], 0),
  ('JavaScript', 'What does the === operator check?', ARRAY['Value only', 'Value and type', 'Type only', 'Whether both are numbers'], 1),
  ('JavaScript', 'What does Array.map return?', ARRAY['A new array with each item transformed', 'Only the first matching item', 'A single summed value', 'Nothing, it changes the original array'], 0),
  ('React', 'Which hook stores state in a function component?', ARRAY['useEffect', 'useState', 'useRef', 'useMemo'], 1),
  ('React', 'What is the key prop used for in a list?', ARRAY['Styling each item', 'Helping React track which items changed', 'Passing data to children', 'Making items clickable'], 1),
  ('React', 'How does a parent component pass data to a child?', ARRAY['Through props', 'Through the DOM id', 'Through CSS classes', 'Through localStorage only'], 0),
  ('React', 'When does useEffect with an empty dependency array run?', ARRAY['On every render', 'After the first render only', 'Before the first render only', 'Never'], 1),
  ('React', 'What does JSX compile to?', ARRAY['HTML strings at runtime', 'Function calls that create React elements', 'CSS rules', 'SQL queries'], 1),
  ('SQL', 'Which clause filters rows before they are grouped?', ARRAY['HAVING', 'WHERE', 'ORDER BY', 'LIMIT'], 1),
  ('SQL', 'Which join returns only rows that match in both tables?', ARRAY['INNER JOIN', 'LEFT JOIN', 'CROSS JOIN', 'OUTER JOIN'], 0),
  ('SQL', 'Which function counts rows?', ARRAY['SUM', 'COUNT', 'AVG', 'ROUND'], 1),
  ('SQL', 'What does a PRIMARY KEY guarantee?', ARRAY['A unique, non-null identifier for each row', 'That the column is sorted', 'That the column holds text', 'That the table has no other keys'], 0),
  ('SQL', 'Which statement changes rows that already exist?', ARRAY['INSERT', 'UPDATE', 'SELECT', 'CREATE'], 1)
) AS v(skill, prompt, options, correct_index) ON v.skill = s.name;
