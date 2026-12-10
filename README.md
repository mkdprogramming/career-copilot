# Career Co-pilot

Bilingual (English/Bangla) career assistance app. Users upload a LinkedIn profile PDF exported through LinkedIn’s built-in **More > Save to PDF** feature.

## Privacy and automation constraint

- **No automated posting, commenting, connecting, or profile-view scraping.**
- Every outbound action requires an explicit user click.
- Profile data enters the system only through a PDF uploaded by the user.
- Job matches use only a configured job-board API; LinkedIn scraping is prohibited.

## Stack

- Next.js App Router
- PostgreSQL
- PDF parsing with `pdf-parse`
- node-cron scheduled generation
- OpenAI-compatible LLM API
- DOCX/PDF CV export

## Structure

```text
app/                 Next.js routes
components/          Dashboard and bilingual UI
lib/                 Database, PDF, LLM, jobs, CV modules
jobs/                Scheduled suggestion worker
sql/                 PostgreSQL schema
public/              Static assets
```

## Setup

```bash
npm install
cp .env.example .env.local
npm run db:migrate
npm run dev
```

## Environment

See `.env.example`.
