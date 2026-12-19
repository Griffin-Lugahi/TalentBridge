INSERT INTO skills (name) VALUES
  ('JavaScript'), ('TypeScript'), ('React'), ('Node.js'), ('Express'),
  ('PostgreSQL'), ('HTML'), ('CSS'), ('Tailwind CSS'), ('Git'),
  ('REST APIs'), ('Python'), ('SQL'), ('Figma'), ('User Research'),
  ('Prototyping'), ('Data Analysis'), ('Project Management')
ON CONFLICT (name) DO NOTHING;
