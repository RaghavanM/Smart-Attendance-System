# API Documentation

Base URL: `http://127.0.0.1:8000/api`

## Authentication

Include JWT token in requests:
```
Authorization: Bearer <access_token>
```

### POST `/auth/login/`
```json
{ "username": "admin", "password": "admin123" }
```
Response includes `access`, `refresh`, and `user` objects.

### POST `/auth/register/`
Register as student or faculty (not admin).

### POST `/auth/refresh/`
```json
{ "refresh": "<refresh_token>" }
```

## Core Resources

Standard REST CRUD on:
- `/departments/`
- `/subjects/`
- `/students/` (admin create uses extended payload)
- `/faculty/`
- `/faculty-assignments/`

Query params: `search`, `page`, filter fields per viewset.

## Attendance

### GET `/attendance/records/`
Filter: `subject`, `student`, `date`, `status`, `method`

### POST `/attendance/records/bulk_mark/`
```json
{
  "subject": 1,
  "date": "2026-05-16",
  "records": [{ "student_id": 1, "status": "present" }]
}
```

### POST `/attendance/face/register/` (multipart)
- `student_id`: integer
- `image`: file

### POST `/attendance/face/recognize/` (multipart)
- `subject_id`: integer
- `image`: file

### POST `/attendance/qr-sessions/`
```json
{ "subject": 1 }
```

### GET `/attendance/qr-sessions/{id}/qr_image/`
Returns PNG QR code.

### POST `/attendance/qr/scan/`
```json
{ "session_id": "uuid-string" }
```

### GET `/attendance/analytics/`
Query: `department`, `subject`

### GET `/attendance/reports/export/`
Query: `format=csv|pdf`, `subject`, `date_from`, `date_to`

### GET `/attendance/student-stats/`
Student role only – returns overall % and per-subject breakdown.

### GET `/attendance/notifications/`
User's notifications. POST `/attendance/notifications/mark_all_read/`
