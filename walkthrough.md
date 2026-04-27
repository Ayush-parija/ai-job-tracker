# AI-Powered Job Application Tracker — Walkthrough

I have successfully built the complete AI-Powered Job Application Tracker as requested. The application features a robust Django backend and a modern React frontend with a sleek dark mode design.

## What was accomplished

### 1. Backend (Django & DRF)
- **User Authentication**: Implemented secure JWT-based registration and login. Each user has isolated job tracking data.
- **Job Application Management**: Built full CRUD endpoints for job applications with advanced filtering, searching, and pagination. Added an endpoint to export applications as a CSV.
- **Resume & Cover Letter Upload**: Configured secure file uploads for resumes (PDF/DOCX) and cover letters. Added logic to track the "primary" resume.
- **AI Integration (OpenAI)**: 
  - Created an endpoint to generate tailored cover letters using `gpt-4o` based on the user's resume and the job description.
  - Implemented an NLP-based resume analyzer that compares job description keywords with the user's resume to calculate a match score and suggest missing keywords.
- **Reminders System**: Added a `Reminder` model and a Celery task (`send_due_reminders`) to automatically send email notifications for follow-ups and interviews.
- **Database**: Configured to use PostgreSQL with proper indexing for performance.

### 2. Frontend (React & Vite)
- **Responsive UI**: Developed a premium, dark-mode first design system with custom CSS, modern typography (Inter & JetBrains Mono), and smooth micro-animations.
- **Pages**:
  - **Auth**: Beautiful login and registration pages.
  - **Dashboard**: Features Recharts for visual analytics (Total applications, Success rate, Monthly trend, Status breakdown) and a list of recent applications.
  - **Job List**: Displays all applications with a search bar, status filters, and pagination.
  - **Job Detail**: A comprehensive 5-tab view (Overview, Cover Letter, Resume, NLP Analysis, Reminders) to manage everything related to a specific application.
  - **Add/Edit Job**: Form to manually add or update job applications.
- **API Integration**: Configured Axios with JWT interceptors for automatic token refresh.

### 3. Security & Best Practices
- Used environment variables (`.env`) for all secrets (Database, OpenAI API Key, Email credentials).
- Implemented proper error handling and input validation on both frontend and backend.
- Structured the project cleanly with separate Django apps (`accounts`, `jobs`, `documents`, `ai_tools`, `reminders`).

### 4. Docker & Deployment
- Created a `docker-compose.yml` that orchestrates PostgreSQL, Redis, the Django backend, Celery workers, and the React frontend.
- Added a `README.md` with detailed local setup instructions, API documentation, and deployment guides (Render/Railway/Vercel).

## How to Run the Project

The easiest way to run the project is using Docker Compose.

1. Navigate to the project directory:
   ```bash
   cd "C:\Users\ayush\Desktop\python project\job-tracker"
   ```
2. Make sure you have Docker Desktop running.
3. Edit the `.env` file (copied from `.env.example`) to include your `OPENAI_API_KEY` (if you want AI features) and email credentials.
4. Run the following command:
   ```bash
   docker-compose up --build
   ```
5. Access the application:
   - Frontend: http://localhost:5173
   - Backend API: http://localhost:8000
   - Admin Panel: http://localhost:8000/admin

Alternatively, you can follow the manual setup instructions provided in the `README.md` to run the backend and frontend locally using `python manage.py runserver` and `npm run dev`.

Enjoy your new AI-powered job application tracker!
