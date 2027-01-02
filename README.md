# TalentBridge
A talent discovery and recruitment platform that connects skilled people with employers, built full-stack from scratch.

**Live demo:** https://talentbridge-gqy4.onrender.com
(free hosting, so the first load can take about a minute)

![Dashboard](docs/dashboard.png)
![Messages](docs/messages.png)

## What it does
**Talent**
- Create a profile (headline, location, bio) and choose their skills
- Browse and search jobs, with a **match percentage** based on how many of a job's required skills they have
- Apply for jobs and follow the status (submitted, shortlisted, rejected)
- Take short skill assessments; passing adds a verified badge that employers can see
- Message employers they have applied to

**Employers**
- Post jobs with required skills
- See every applicant with their profile, skills and match percentage
- See which of an applicant skills are verified
- Shortlist or reject applicants
- Message applicants

**Everyone**
- Sign up and log in, with different menus and permissions for talent and employers
- Unread message badges that update automatically

## Tech
| Layer | Technology |
|---|---|
| Frontend | React (Vite) |
| Backend | Node.js, Express, REST API |
| Database | PostgreSQL |
| Auth | bcrypt password hashing, JSON Web Tokens |
| Hosting | Render (web service and database) |

## How the match percentage works
For each job, the database counts how many of the job's required skills the talent also has, divided by the number of required skills. A job needing four skills, where the talent has three, shows 75%. It is a single SQL query joining `job_skills` and `talent_skills`.

## Skill assessments
Talent can take short multiple-choice quizzes for a skill. Passing (70% or more) adds the skill to their profile with a **verified** badge, which employers see on the applicant card.

- Scoring happens on the server, and the correct answers are never sent to the browser
- A verified skill cannot be removed through the skills list, even with a hand-made request
- After a failed attempt there is a 10-minute wait before retaking, to stop guessing
- Scoring and the retake wait are covered by unit tests: `cd server && npm test`

## Security
- Passwords are hashed with bcrypt and never returned by the API
- Login tokens expire after one day, and roles are checked on the server
- Every database query uses parameters, which prevents SQL injection
- Helmet security headers, and rate limiting on login and signup
- Inputs are validated and length-limited
- Messaging is only allowed between an employer and a talent who applied to one of their jobs, and this is enforced on the server

Known limitations: the login token is kept in browser storage (an HttpOnly cookie would be safer), and new messages are fetched every few seconds rather than pushed in real time.

## Run it locally
Needs Node.js 22.12+ and PostgreSQL.

1. Create the database and tables:
```
psql -U postgres -c "CREATE DATABASE talentbridge;"
psql -U postgres -d talentbridge -f server/db/schema.sql
psql -U postgres -d talentbridge -f server/db/seed.sql
psql -U postgres -d talentbridge -f server/db/messages.sql
psql -U postgres -d talentbridge -f server/db/unread.sql
```
2. Copy `server/.env.example` to `server/.env` and fill in `PGPASSWORD` and `JWT_SECRET`.
3. In one terminal: `cd server && npm install && npm run dev`
4. In another: `cd client && npm install && npm run dev`
5. Open http://localhost:5173

## API
Routes marked talent or employer need a login token (`Authorization: Bearer <token>`).

| Method | Route | Who | What it does |
|---|---|---|---|
| POST | /api/auth/signup | anyone | Create an account |
| POST | /api/auth/login | anyone | Log in and receive a token |
| GET | /api/jobs | anyone | List jobs (talent also get a match %) |
| POST | /api/jobs | employer | Post a job with required skills |
| GET | /api/jobs/mine | employer | My jobs with applicant counts |
| GET | /api/jobs/applied | talent | Jobs I applied for, with status |
| POST | /api/jobs/:id/apply | talent | Apply for a job |
| GET | /api/jobs/:id/applicants | employer | Applicants for my job |
| PATCH | /api/jobs/:id/applicants/:userId | employer | Shortlist or reject |
| GET | /api/skills | anyone | List all skills |
| GET, PUT | /api/skills/mine | talent | Read or save my skills |
| GET, PUT | /api/profile | talent | Read or save my profile |
| GET | /api/messages/contacts | logged in | People I can message, with unread counts |
| GET | /api/messages/unread | logged in | Total unread messages |
| GET, POST | /api/messages/:userId | logged in | Read or send messages |
| GET | /api/assessments | talent | List assessments with my best score and any retake wait |
| GET | /api/assessments/:id/questions | talent | Quiz questions (answers are never sent) |
| POST | /api/assessments/:id/submit | talent | Score a quiz; passing verifies the skill |
| GET | /api/assessments/history | talent | My recent attempts |
| GET | /api/skills/verified | talent | Skills I have verified |
| GET | /api/stats | anyone | Public counts for the landing page |

## What I learned
- How a React page, an Express API and a PostgreSQL database fit together
- Authentication versus authorization (401 versus 403)
- Designing tables with relationships, and writing SQL joins
- Deploying a full-stack app and connecting it to a hosted database
- Debugging real problems: duplicated code, port clashes and environment variables
