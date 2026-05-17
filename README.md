# AI-Based Smart Attendance Management System

A full-stack attendance management platform with **face recognition**, **QR code attendance**, role-based dashboards, analytics, and report exports.

## Tech Stack

| Layer | Technologies |
|-------|-------------|
| Frontend | React, Vite, Tailwind CSS, Axios, React Router, Recharts |
| Backend | Python, Django, Django REST Framework, SimpleJWT |
| Database | PostgreSQL (production) / SQLite (development) |
| AI | OpenCV, face_recognition, NumPy |

## Features

- **Authentication**: JWT login/logout, registration, password reset, role-based access (Admin, Faculty, Student)
- **Admin**: Manage students, faculty, departments, subjects, view all attendance, analytics, PDF/CSV exports
- **Faculty**: Manual attendance, face recognition webcam, QR sessions, reports & statistics
- **Student**: Attendance percentage, subject-wise stats, QR scan, alerts, profile settings
- **Face Recognition**: Register faces, real-time multi-face detection & matching
- **QR Attendance**: Time-limited sessions, duplicate scan prevention
- **UI**: Modern SaaS dashboard with glassmorphism, dark/light mode, responsive layout

## Project Structure

```
Attendance System/
├── backend/          # Django API
│   ├── accounts/     # User auth & JWT
│   ├── core/         # Students, faculty, departments, subjects
│   └── attendance/   # Attendance, face data, QR, notifications
├── frontend/         # React SPA
│   └── src/
│       ├── components/
│       ├── pages/
│       ├── services/
│       └── context/
└── README.md
```

## Quick Start

### Prerequisites

- Python 3.10+
- Node.js 18+
- (Optional) PostgreSQL
- (Optional) CMake & Visual C++ Build Tools on Windows for `face_recognition`

### Backend Setup

```bash
cd backend
python -m venv venv
# Windows
venv\Scripts\activate
# macOS/Linux
source venv/bin/activate

pip install -r requirements.txt
copy .env.example .env   # Windows
# cp .env.example .env   # macOS/Linux

python manage.py migrate
python manage.py seed_demo
python manage.py runserver
```

API runs at **http://127.0.0.1:8000**

### Frontend Setup

```bash
cd frontend
npm install
copy .env.example .env
npm run dev
```

App runs at **http://localhost:5173**

### Demo Credentials

| Role | Username | Password |
|------|----------|----------|
| Admin | admin | admin123 |
| Faculty | faculty1 | faculty123 |
| Student | student1 | student123 |

## Environment Variables

### Backend (`backend/.env`)

```env
SECRET_KEY=your-secret-key
DEBUG=True
DATABASE_URL=sqlite:///db.sqlite3
CORS_ALLOWED_ORIGINS=http://localhost:5173
FRONTEND_URL=http://localhost:5173
```

For PostgreSQL:
```env
DATABASE_URL=postgres://user:password@localhost:5432/attendance_db
```

### Frontend (`frontend/.env`)

```env
VITE_API_URL=http://127.0.0.1:8000/api
```

## API Documentation

Base URL: `http://127.0.0.1:8000/api`

### Authentication
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/auth/login/` | Login (returns JWT + user) |
| POST | `/auth/register/` | Register student/faculty |
| POST | `/auth/logout/` | Blacklist refresh token |
| GET/PATCH | `/auth/me/` | Profile |
| POST | `/auth/password-reset/` | Request reset email |
| POST | `/auth/refresh/` | Refresh access token |

### Core
| Method | Endpoint | Description |
|--------|----------|-------------|
| CRUD | `/departments/` | Departments |
| CRUD | `/subjects/` | Subjects |
| CRUD | `/students/` | Students |
| CRUD | `/faculty/` | Faculty |

### Attendance
| Method | Endpoint | Description |
|--------|----------|-------------|
| CRUD | `/attendance/records/` | Attendance records |
| POST | `/attendance/records/bulk_mark/` | Bulk manual attendance |
| POST | `/attendance/face/register/` | Register student face |
| POST | `/attendance/face/recognize/` | Recognize & mark |
| CRUD | `/attendance/qr-sessions/` | QR sessions |
| POST | `/attendance/qr/scan/` | Student QR scan |
| GET | `/attendance/analytics/` | Analytics data |
| GET | `/attendance/reports/export/` | PDF/CSV export |

All protected endpoints require header: `Authorization: Bearer <access_token>`

## Face Recognition Notes

- Requires `face_recognition` and `dlib` (may need extra build tools on Windows)
- Faculty can register faces via image upload
- Live attendance uses webcam capture sent to the API
- Encodings stored in `media/face_encodings/`

If face libraries fail to install, the rest of the system works; only face endpoints will error.

## Deployment

### Frontend (Vercel)

1. Set root directory to `frontend`
2. Build command: `npm run build`
3. Output: `dist`
4. Env: `VITE_API_URL=https://your-api.onrender.com/api`

### Backend (Render)

1. Use `backend/render.yaml` or connect repo
2. Set environment variables from `.env.example`
3. Add PostgreSQL and set `DATABASE_URL`
4. Build: `pip install -r requirements.txt && python manage.py migrate && python manage.py collectstatic --noinput`

## License

MIT
