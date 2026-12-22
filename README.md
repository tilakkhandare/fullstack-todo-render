# Full-Stack To-Do App (Render Deployment Ready)

A production-ready full-stack To-Do application designed for the SkillPilots task implementation steps:
1. Push code to GitHub repository
2. Create Render service for backend with PostgreSQL add-on
3. Create Render static site for React build
4. Configure environment variables for DB and JWT secret
5. Test live URLs for API and front-end

## Project Structure

- `backend/` — FastAPI + SQLAlchemy (PostgreSQL) + JWT authentication
- `frontend/` — React + Vite static site with auth & task CRUD
- `render.yaml` — Blueprint for Render (optional)

## Quick Local Run

### Backend
```bash
cd backend
python -m venv .venv
source .venv/bin/activate  # or .venv\Scripts\activate on Windows
pip install -r requirements.txt
export DATABASE_URL="sqlite:///./todo.db"
export JWT_SECRET="dev-secret-change-me"
uvicorn app.main:app --reload --port 8000
```

### Frontend
```bash
cd frontend
npm install
export VITE_API_URL="http://localhost:8000"
npm run dev
```

## Render Deployment Steps

1. **GitHub**: Push this folder to a new GitHub repository.
2. **PostgreSQL + Backend**:
   - Create a Render PostgreSQL database and copy its **Internal Database URL**.
   - Create a Render **Web Service** pointing to `backend/`:
     - Build Command: `pip install -r requirements.txt`
     - Start Command: `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
     - Env Vars:
       - `DATABASE_URL` = `<Internal Database URL>`
       - `JWT_SECRET` = `<strong random secret>`
       - `CORS_ORIGINS` = `https://<your-frontend>.onrender.com`
3. **Frontend Static Site**:
   - Create a Render **Static Site** pointing to `frontend/`:
     - Build Command: `npm install && npm run build`
     - Publish Directory: `dist`
     - Env Vars:
       - `VITE_API_URL` = `https://<your-backend>.onrender.com`
4. **Verify**:
   - Test `GET https://<your-backend>.onrender.com/health`
   - Sign up, log in, create/toggle/delete todos in the live React UI.
