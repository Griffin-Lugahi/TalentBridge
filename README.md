# TalentBridge
![TalentBridge](docs/screenshot.png)
A talent discovery and recruitment platform (work in progress).

**Live demo:** https://talentbridge-gqy4.onrender.com (free hosting, so the first load can take about a minute)

**Tech:** React, Node.js, Express, PostgreSQL, JWT authentication

## Working so far
- Sign up and log in as talent or employer, with role-based access
- Employers post jobs with required skills (form in the app)
- Talent choose their skills and see a match percentage on every job
- Talent apply for jobs, with duplicate applications blocked

## Run it locally
Needs Node.js 22.12+ and PostgreSQL.

1. Create the database:
```
psql -U postgres -c "CREATE DATABASE talentbridge;"
psql -U postgres -d talentbridge -f server/db/schema.sql
psql -U postgres -d talentbridge -f server/db/seed.sql
```
2. Copy `server/.env.example` to `server/.env` and fill in `PGPASSWORD` and `JWT_SECRET`.
3. In one terminal: `cd server && npm install && npm run dev`
4. In another: `cd client && npm install && npm run dev`
5. Open http://localhost:5173

## API
Routes marked "talent" or "employer" need a login token (`Authorization: Bearer <token>`).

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
| GET / PUT | /api/skills/mine | talent | Read or save my skills |

## Security
- Passwords are hashed with bcrypt and never stored or returned
- Login tokens (JWT) expire after one day, and roles are checked on the server
- Queries use parameters, which prevents SQL injection
- Helmet security headers and rate limiting on login and signup
- Inputs are validated and length-limited

## What I learned
- How a React page, an Express API and a PostgreSQL database fit together
- Authentication versus authorization (401 versus 403)
- Designing tables with relationships, and writing SQL joins for the match percentage
- Deploying a full-stack app and connecting it to a hosted database
