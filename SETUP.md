# Aurum Café — Complete Setup Guide for VS Code

## Prerequisites

Install these before anything else:

| Tool | Version | Download |
|------|---------|----------|
| Node.js | 18+ | https://nodejs.org |
| Python | 3.11+ | https://python.org |
| PostgreSQL | 15+ | https://postgresql.org/download |
| VS Code | Latest | https://code.visualstudio.com |
| Git | Any | https://git-scm.com |

---

## Step 1 — Folder Structure

Place the files exactly like this on your machine:

```
aurum-cafe/                          ← root folder (open this in VS Code)
│
├── aurum-cafe.code-workspace        ← double-click this to open VS Code
├── .gitignore
│
├── frontend/                        ← React + Tailwind + Three.js
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   ├── tailwind.config.js
│   ├── postcss.config.js
│   └── src/
│       ├── main.jsx
│       ├── App.jsx
│       ├── index.css
│       └── components/
│           ├── HeroCanvas.jsx       ← Three.js hero scene
│           ├── Navbar.jsx
│           ├── Hero.jsx
│           ├── Story.jsx
│           ├── Menu.jsx
│           ├── Experience.jsx       ← Three.js lattice scene
│           ├── Gallery.jsx
│           ├── Testimonials.jsx
│           ├── Reserve.jsx
│           ├── Footer.jsx
│           └── Cursor.jsx
│
└── backend/                         ← FastAPI + SQLAlchemy + PostgreSQL
    ├── main.py
    ├── requirements.txt
    ├── alembic.ini
    ├── .env.example                 ← copy this to .env
    ├── README.md
    └── app/
        ├── __init__.py
        ├── core/
        │   ├── __init__.py
        │   ├── config.py            ← reads .env settings
        │   ├── database.py          ← async SQLAlchemy engine
        │   └── security.py          ← JWT + bcrypt
        ├── models/
        │   ├── __init__.py
        │   └── models.py            ← all DB tables (ORM)
        ├── schemas/
        │   ├── __init__.py
        │   └── schemas.py           ← Pydantic request/response models
        ├── services/
        │   └── __init__.py
        └── api/
            ├── __init__.py
            └── v1/
                ├── __init__.py
                ├── auth.py          ← register / login / me
                ├── reservations.py  ← table booking CRUD
                ├── menu.py          ← menu categories + items
                ├── newsletter.py    ← subscribe / unsubscribe
                └── contact.py      ← contact form
```

---

## Step 2 — Open in VS Code

**Option A — Workspace file (recommended):**
```
Double-click  aurum-cafe.code-workspace
```
This opens both `frontend/` and `backend/` as separate roots in the Explorer sidebar.

**Option B — Manual:**
```
File → Open Folder → select the aurum-cafe/ root folder
```

### Install Recommended Extensions
VS Code will prompt you. Click **Install All**, or install manually:
- **Prettier** (`esbenp.prettier-vscode`) — JS/JSX formatting
- **Tailwind CSS IntelliSense** (`bradlc.vscode-tailwindcss`) — class autocomplete
- **Python** (`ms-python.python`) — Python language support
- **Pylance** (`ms-python.pylance`) — Python intellisense
- **Black Formatter** (`ms-python.black-formatter`) — Python formatting
- **REST Client** (`humao.rest-client`) — test API endpoints in VS Code

---

## Step 3 — PostgreSQL Database Setup

Open a terminal (inside VS Code: `Ctrl+`` ` or Terminal → New Terminal):

### On macOS/Linux:
```bash
# Start PostgreSQL (if not running)
brew services start postgresql@15     # macOS with Homebrew
# OR
sudo service postgresql start          # Linux

# Create the database and user
psql postgres
```

### On Windows:
```
# Open pgAdmin (installed with PostgreSQL) OR use psql from Start Menu
psql -U postgres
```

### Inside psql:
```sql
CREATE USER aurum WITH PASSWORD 'aurum_secret';
CREATE DATABASE aurum_cafe OWNER aurum;
GRANT ALL PRIVILEGES ON DATABASE aurum_cafe TO aurum;
\q
```

---

## Step 4 — Backend Setup

In VS Code, open a terminal and run:

```bash
# Navigate to backend
cd backend

# Create Python virtual environment
python -m venv .venv

# Activate it
# macOS / Linux:
source .venv/bin/activate
# Windows (PowerShell):
.venv\Scripts\Activate.ps1
# Windows (CMD):
.venv\Scripts\activate.bat

# Install all dependencies
pip install -r requirements.txt
```

### Create your .env file:
```bash
# Copy the example
cp .env.example .env
```

Then open `backend/.env` in VS Code and edit if needed:
```env
DATABASE_URL=postgresql+asyncpg://aurum:aurum_secret@localhost:5432/aurum_cafe
SECRET_KEY=any-long-random-string-here-make-it-32-chars
```

### Start the backend server:
```bash
uvicorn main:app --reload --port 8000
```

You should see:
```
INFO:     Uvicorn running on http://127.0.0.1:8000
INFO:     Application startup complete.
```

Tables are auto-created on first startup (no migrations needed for dev).

**API Docs:** Open http://localhost:8000/api/docs in your browser — you'll see the interactive Swagger UI.

---

## Step 5 — Frontend Setup

Open a **second terminal** in VS Code (`+` button in terminal panel):

```bash
# Navigate to frontend
cd frontend

# Install all npm packages (Three.js, React, Tailwind, etc.)
npm install

# Start the dev server
npm run dev
```

You should see:
```
  VITE v8.x  ready in 300ms
  ➜  Local:   http://localhost:5173/
```

**Open http://localhost:5173** — the full luxury café site is live.

---

## Step 6 — Both Running Together

Your VS Code terminal panel should have **two tabs**:

```
Terminal 1 (backend)                Terminal 2 (frontend)
─────────────────────               ──────────────────────
cd backend                          cd frontend
source .venv/bin/activate           npm run dev
uvicorn main:app --reload           → http://localhost:5173
→ http://localhost:8000
```

Use the split terminal button (`⎇` icon) to see both side-by-side.

---

## Quick Reference — All URLs

| What | URL |
|------|-----|
| Frontend (site) | http://localhost:5173 |
| Backend API root | http://localhost:8000 |
| Swagger UI (API docs) | http://localhost:8000/api/docs |
| ReDoc (alt docs) | http://localhost:8000/api/redoc |
| Health check | http://localhost:8000/api/health |

---

## Testing the API in VS Code

With the REST Client extension, create `backend/test.http`:

```http
### Health check
GET http://localhost:8000/api/health

### Register a staff user
POST http://localhost:8000/api/v1/auth/register
Content-Type: application/json

{
  "email": "admin@aurumcafe.in",
  "full_name": "Arjun Mehta",
  "password": "securepass123",
  "role": "admin"
}

### Login
POST http://localhost:8000/api/v1/auth/login
Content-Type: application/json

{
  "email": "admin@aurumcafe.in",
  "password": "securepass123"
}

### Create a reservation (public — no auth needed)
POST http://localhost:8000/api/v1/reservations/
Content-Type: application/json

{
  "name": "Priya Sharma",
  "email": "priya@example.com",
  "phone": "+91 98765 43210",
  "date": "2026-06-15",
  "time": "7:00 PM",
  "guests": 2,
  "occasion": "Anniversary",
  "special_requests": "Window seat please"
}

### Subscribe to newsletter
POST http://localhost:8000/api/v1/newsletter/subscribe
Content-Type: application/json

{
  "email": "guest@example.com",
  "source": "hero"
}
```

Click **Send Request** above each block to test.

---

## Common Issues & Fixes

| Error | Fix |
|-------|-----|
| `ModuleNotFoundError: asyncpg` | Run `pip install -r requirements.txt` inside `.venv` |
| `connection refused 5432` | PostgreSQL isn't running — start it first |
| `role "aurum" does not exist` | Run the `CREATE USER` SQL command in Step 3 |
| `npm: command not found` | Install Node.js from nodejs.org |
| Tailwind classes not showing | Run `npm install` again; check `tailwind.config.js` content paths |
| CORS error in browser | Check `ALLOWED_ORIGINS` in `backend/.env` includes `http://localhost:5173` |
| Port 8000 already in use | `lsof -i :8000` then `kill -9 <PID>`, or use `--port 8001` |

---

## VS Code Keyboard Shortcuts (useful for this project)

| Shortcut | Action |
|----------|--------|
| `` Ctrl+` `` | Open/toggle terminal |
| `Ctrl+Shift+5` | Split terminal |
| `Ctrl+P` | Quick open file |
| `Ctrl+Shift+P` | Command palette |
| `Ctrl+B` | Toggle sidebar |
| `Alt+Click` | Multi-cursor |
| `Ctrl+D` | Select next occurrence |
