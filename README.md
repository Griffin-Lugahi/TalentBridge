# TalentBridge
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
