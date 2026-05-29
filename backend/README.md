# Aurum Café — Full Stack Project

> Luxury café website with Three.js frontend, FastAPI backend & PostgreSQL database.

---

## Project Structure

```
aurum-cafe/
├── cafe/                   ← React + Tailwind + Three.js Frontend
│   ├── src/
│   │   ├── components/
│   │   │   ├── HeroCanvas.jsx    ← Three.js hero scene
│   │   │   ├── Navbar.jsx
│   │   │   ├── Hero.jsx
│   │   │   ├── Story.jsx
│   │   │   ├── Menu.jsx
│   │   │   ├── Experience.jsx    ← Three.js node lattice background
│   │   │   ├── Gallery.jsx
│   │   │   ├── Testimonials.jsx
│   │   │   ├── Reserve.jsx
│   │   │   ├── Footer.jsx
│   │   │   └── Cursor.jsx        ← Custom gold cursor
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── index.html
│   ├── vite.config.js
│   └── tailwind.config.js
│
└── cafe-backend/           ← FastAPI Backend
    ├── main.py             ← App entry, CORS, routers
    ├── app/
    │   ├── core/
    │   │   ├── config.py   ← Pydantic settings (.env)
    │   │   ├── database.py ← Async SQLAlchemy engine
    │   │   └── security.py ← JWT + bcrypt
    │   ├── models/
    │   │   └── models.py   ← All ORM models
    │   ├── schemas/
    │   │   └── schemas.py  ← Pydantic v2 request/response models
    │   └── api/v1/
    │       ├── auth.py         ← Register / Login / Me
    │       ├── reservations.py ← Full CRUD for table bookings
    │       ├── menu.py         ← Menu categories + items
    │       ├── newsletter.py   ← Subscribe / unsubscribe
    │       └── contact.py      ← Contact form
    └── requirements.txt
```

---

## Frontend — React + Tailwind + Three.js

### Design System
| Token        | Value                              |
|-------------|-------------------------------------|
| Font Display | Cormorant Garamond (serif)          |
| Font Body    | DM Sans (sans-serif)                |
| Gold         | `#c9a84c`                           |
| Espresso     | `#0f0a06`                           |
| Cream        | `#faf8f3`                           |

### Three.js Scenes
1. **Hero Canvas** (`HeroCanvas.jsx`)
   - 120 gold floating particles with sine-wave drift
   - Steam/smoke wisps rising with shader-based alpha fade
   - 8 atmospheric gold torus rings rotating slowly
   - Central coffee sphere with custom GLSL swirl shader + Fresnel rim glow
   - Glow halo with pulsing additive blending
   - Mouse parallax — camera follows cursor smoothly

2. **Experience Canvas** (`Experience.jsx`)
   - 60 interconnected nodes forming an animated lattice
   - Edges dynamically update as nodes drift
   - Full scene slow Y-axis rotation

### Sections
| Section       | Key Features                                                     |
|--------------|------------------------------------------------------------------|
| Hero         | Three.js canvas, animated headline, dual CTA, scroll indicator  |
| Story        | SVG coffee bean graphic, stats counter, founder quote            |
| Menu         | Category filter tabs, 15 items, badge system, add-to-order       |
| Experience   | Three.js lattice bg, 4 experience cards, hours strip             |
| Gallery      | 6-panel masonry grid with SVG artworks, hover overlays           |
| Testimonials | Auto-rotating carousel, 4 reviews, press logos                   |
| Reserve      | Full 8-field form, success state, validation                     |
| Footer       | 4-col layout, social links, newsletter input                     |

### Running Frontend
```bash
cd cafe
npm install
npm run dev          # localhost:5173
npm run build        # production build → dist/
```

---

## Backend — FastAPI + PostgreSQL

### Tech Stack
| Layer       | Choice                                     |
|------------|---------------------------------------------|
| Framework   | FastAPI 0.115                              |
| ORM         | SQLAlchemy 2.0 (async)                     |
| Driver      | asyncpg (PostgreSQL)                        |
| Auth        | JWT (python-jose) + bcrypt (passlib)        |
| Validation  | Pydantic v2                                |
| Migrations  | Alembic                                    |
| Server      | Uvicorn                                    |

### API Endpoints

#### Auth `/api/v1/auth`
| Method | Path        | Auth | Description                  |
|--------|-------------|------|------------------------------|
| POST   | `/register` | No   | Create staff account         |
| POST   | `/login`    | No   | Email + password → JWT token |
| GET    | `/me`       | JWT  | Get current user profile     |

#### Reservations `/api/v1/reservations`
| Method | Path              | Auth | Description                     |
|--------|-------------------|------|---------------------------------|
| POST   | `/`               | No   | Guest creates reservation        |
| GET    | `/`               | JWT  | List all (with filters)          |
| GET    | `/{id}`           | JWT  | Get single reservation           |
| PATCH  | `/{id}/status`    | JWT  | Update status                    |
| DELETE | `/{id}`           | JWT  | Cancel reservation               |

#### Menu `/api/v1/menu`
| Method | Path                    | Auth | Description              |
|--------|-------------------------|------|--------------------------|
| GET    | `/`                     | No   | Full menu with categories|
| POST   | `/items`                | JWT  | Create menu item         |
| PATCH  | `/items/{id}/toggle`    | JWT  | Toggle availability      |
| DELETE | `/items/{id}`           | JWT  | Delete item              |

#### Newsletter `/api/v1/newsletter`
| Method | Path           | Auth | Description      |
|--------|----------------|------|------------------|
| POST   | `/subscribe`   | No   | Subscribe email  |
| DELETE | `/unsubscribe` | No   | Unsubscribe      |

#### Contact `/api/v1/contact`
| Method | Path | Auth | Description        |
|--------|------|------|--------------------|
| POST   | `/`  | No   | Submit contact form|

### Running Backend
```bash
cd cafe-backend
python -m venv venv && source venv/bin/activate
pip install -r requirements.txt

# Create .env
cp .env.example .env     # Edit DATABASE_URL, SECRET_KEY

# Run migrations
alembic upgrade head

# Start server
uvicorn main:app --reload --port 8000
# Docs at: http://localhost:8000/api/docs
```

---

## Database — PostgreSQL Schema

### Tables Overview

```
users                   Staff and admin accounts
customers               Guest profiles (auto-created on first reservation)
reservations            Table booking requests
menu_categories         Coffee | Teas | Pastries | Brunch
menu_items              Individual menu entries with price & availability
orders                  In-café orders (linked to reservation or walk-in)
order_items             Line items per order
newsletter_subscribers  Email list subscribers
contact_messages        Contact form submissions
```

### Entity Relationship Diagram

```
users
  id, email, full_name, hashed_pw, role, is_active

customers (1)────────(many) reservations
  id, full_name, email, phone,        id, customer_id(FK), guest_name, guest_email
  notes, visit_count                  date, time, guests, occasion, status
                                      confirmed_by(FK→users), special_requests

reservations (1)────(0..1) orders (1)────(many) order_items (many)────(1) menu_items
                            id, reservation_id      id, order_id             id, category_id(FK)
                            table_number            menu_item_id(FK)         name, price, badge
                            status, total           quantity, unit_price      is_available

menu_categories (1)──(many) menu_items
  id, name, slug, sort_order

newsletter_subscribers        contact_messages
  id, email, is_active          id, name, email, subject, message, is_read
  source, subscribed_at
```

### Key Design Decisions

1. **Denormalised guest info on reservations** — name/email stored directly on the reservation row so we never lose booking data even if a customer record is deleted.

2. **Async SQLAlchemy** — all DB operations are `async/await` using `asyncpg`, enabling FastAPI's full async performance.

3. **Enum columns** — `ReservationStatus`, `OccasionType`, `OrderStatus` are PostgreSQL native enums via SQLAlchemy.

4. **Soft deletes** — reservations and newsletter subscriptions use status/is_active flags rather than hard deletes.

5. **visit_count** — incremented on every new reservation, enabling future loyalty features.

---

## Environment Variables (`.env`)

```env
APP_ENV=development
DATABASE_URL=postgresql+asyncpg://aurum:password@localhost:5432/aurum_cafe
SECRET_KEY=your-super-secret-key-here
ACCESS_TOKEN_EXPIRE_MINUTES=1440
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=hello@aurumcafe.in
SMTP_PASSWORD=your-app-password
ADMIN_EMAIL=admin@aurumcafe.in
ALLOWED_ORIGINS=["http://localhost:5173","https://aurumcafe.in"]
```

---

## Deployment

### Frontend
```bash
npm run build          # outputs to dist/
# Deploy dist/ to Vercel / Netlify / S3+CloudFront
```

### Backend
```bash
# Docker
docker build -t aurum-api .
docker run -p 8000:8000 --env-file .env aurum-api

# Or on a VPS
uvicorn main:app --host 0.0.0.0 --port 8000 --workers 4
# Reverse proxy with Nginx, SSL with Certbot
```

### Database
```bash
# PostgreSQL on AWS RDS / Supabase / Railway
# Run alembic migrations on deploy:
alembic upgrade head
```
