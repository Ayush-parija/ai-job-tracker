# 🎯 JobTrackr — AI-Powered Job Application Tracker

A full-stack, production-ready web application to track job applications, generate AI cover letters, analyze resume keywords, and schedule reminders.

---

## ✨ Features

| Feature | Status |
|---|---|
| JWT Authentication (register/login) | ✅ |
| Job Applications CRUD (with search & filter) | ✅ |
| Dashboard with analytics charts | ✅ |
| CSV Export | ✅ |
| Resume Upload (PDF/DOCX) | ✅ |
| Cover Letter Management | ✅ |
| AI Cover Letter Generator (OpenAI GPT-4o) | ✅ |
| NLP Resume ↔ Job Keyword Analysis | ✅ |
| Email Reminders (Celery + Redis) | ✅ |
| Dark Mode UI | ✅ |
| Docker / Docker Compose | ✅ |
| Role-based admin panel | ✅ |

---

## 🗂 Project Structure

```
job-tracker/
├── backend/          # Django + DRF
│   ├── config/       # Settings, URLs, Celery
│   └── apps/
│       ├── accounts/ # Auth & user profiles
│       ├── jobs/     # Job applications
│       ├── documents/# Resume & cover letter uploads
│       ├── ai_tools/ # OpenAI + NLP
│       └── reminders/# Email reminders
├── frontend/         # React + Vite
│   └── src/
│       ├── api/      # Axios modules
│       ├── contexts/ # AuthContext
│       ├── pages/    # Login, Dashboard, Jobs…
│       └── components/
├── docker-compose.yml
└── .env.example
```

---

## 🚀 Quick Start (Local without Docker)

### 1. Clone & Configure

```bash
git clone <your-repo>
cd job-tracker
cp .env.example .env
# Edit .env with your secrets
```

### 2. Backend Setup

```bash
cd backend

# Create virtual environment
python -m venv venv
venv\Scripts\activate        # Windows
# source venv/bin/activate   # Mac/Linux

# Install dependencies
pip install -r requirements.txt

# Apply migrations
python manage.py migrate

# Create superuser (optional)
python manage.py createsuperuser

# Start development server
python manage.py runserver
```

> Backend runs at **http://localhost:8000**

### 3. Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Start dev server
npm run dev
```

> Frontend runs at **http://localhost:5173**

---

## 🐳 Quick Start (Docker Compose)

```bash
# Copy env file
cp .env.example .env

# Build and start all services
docker-compose up --build

# Access:
# Frontend:  http://localhost:5173
# Backend:   http://localhost:8000
# Admin:     http://localhost:8000/admin
```

---

## ⚙️ Environment Variables

Copy `.env.example` to `.env` and configure:

| Variable | Required | Description |
|---|---|---|
| `SECRET_KEY` | ✅ | Django secret key |
| `DATABASE_URL` | ✅ | PostgreSQL connection URL |
| `REDIS_URL` | ✅ | Redis URL (for Celery) |
| `OPENAI_API_KEY` | ⚡ Optional | Enables AI cover letter + NLP features |
| `EMAIL_HOST_USER` | ⚡ Optional | Gmail address for email reminders |
| `EMAIL_HOST_PASSWORD` | ⚡ Optional | Gmail app password |
| `DEBUG` | ✅ | `True` for dev, `False` for production |

---

## 📡 API Documentation

### Auth Endpoints

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/auth/register/` | Register a new user |
| `POST` | `/api/auth/login/` | Login — returns JWT tokens |
| `POST` | `/api/auth/refresh/` | Refresh access token |
| `GET/PATCH` | `/api/auth/profile/` | Get or update user profile |

**Login response:**
```json
{
  "access": "eyJ...",
  "refresh": "eyJ...",
  "user": { "id": 1, "username": "jane", "email": "jane@example.com" }
}
```

### Job Applications

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/jobs/` | List all jobs (paginated, filterable) |
| `POST` | `/api/jobs/` | Create a new job application |
| `GET` | `/api/jobs/{id}/` | Get a single job |
| `PATCH` | `/api/jobs/{id}/` | Update a job |
| `DELETE` | `/api/jobs/{id}/` | Delete a job |
| `GET` | `/api/jobs/stats/` | Dashboard analytics |
| `GET` | `/api/jobs/export/csv/` | Download CSV export |

**Query params for `GET /api/jobs/`:**
- `search` — full-text search
- `status` — filter by status (`applied`, `interview`, `rejected`, `offer`, `accepted`, `withdrawn`)
- `date_applied_after` / `date_applied_before` — date range
- `ordering` — e.g., `-date_applied`
- `page` — pagination

### Documents

| Method | Endpoint | Description |
|---|---|---|
| `GET/POST` | `/api/documents/resumes/` | List or upload resumes |
| `DELETE` | `/api/documents/resumes/{id}/` | Delete a resume |
| `GET/POST` | `/api/documents/cover-letters/` | List or create cover letters |
| `PATCH/DELETE` | `/api/documents/cover-letters/{id}/` | Update or delete |

### AI Tools

| Method | Endpoint | Body | Description |
|---|---|---|---|
| `POST` | `/api/ai/generate-cover-letter/` | `{ job_application_id, resume_id? }` | Generate cover letter via GPT-4o |
| `POST` | `/api/ai/analyze-resume/` | `{ job_application_id, resume_id }` | Keyword match analysis |

### Reminders

| Method | Endpoint | Description |
|---|---|---|
| `GET/POST` | `/api/reminders/` | List or create reminders |
| `PATCH/DELETE` | `/api/reminders/{id}/` | Update or delete a reminder |

---

## 🔐 Authentication

All protected endpoints require the `Authorization` header:
```
Authorization: Bearer <access_token>
```

Access tokens expire after **15 minutes**. Use `/api/auth/refresh/` with the refresh token to get a new access token.

---

## 🛠 Running Celery (Email Reminders)

```bash
# In one terminal (worker)
celery -A config worker --loglevel=info

# In another terminal (scheduler)
celery -A config beat --loglevel=info
```

---

## 🧪 Running Tests

```bash
cd backend
python manage.py test
```

---

## 📦 Tech Stack

- **Backend:** Python 3.11, Django 4.2, Django REST Framework
- **Database:** PostgreSQL 15
- **Auth:** JWT via `djangorestframework-simplejwt`
- **Task Queue:** Celery + Redis
- **Frontend:** React 18, Vite, React Router v6
- **Charts:** Recharts
- **AI:** OpenAI API (GPT-4o)
- **Containerization:** Docker + Docker Compose

---

## 🚢 Deployment

### Backend → Railway / Render
1. Set `DJANGO_SETTINGS_MODULE=config.settings.production`
2. Set all env vars in the platform dashboard
3. Use the provided `Dockerfile`

### Frontend → Vercel / Netlify
1. Set build command: `npm run build`
2. Set output directory: `dist`
3. Set env var: `VITE_API_URL=https://your-backend-url.railway.app`

---

## 📄 License

MIT
