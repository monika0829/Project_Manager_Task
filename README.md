#  ProjectFlow Backend

Backend API for **ProjectFlow**, a modern project management application.

Built with **Django** and **Django REST Framework**, this API handles authentication, projects, tasks, and dashboard data.

---

##  Screenshots

###  Login

![Login](Screenshots/Login.png)

###  Register

![Register](Screenshots/Register.png)

###  Dashboard

![Dashboard](Screenshots/dashboard.png)

###  Add Project

![Add Project](Screenshots/Project_add.png)

---

## 🧱 Tech Stack

* **Framework:** Django 4.x
* **API:** Django REST Framework
* **Authentication:** JWT (`simplejwt`)
* **Database:** SQLite (development), PostgreSQL (production-ready)
* **Containerization:** Docker (optional)

---

## ✨ What This API Does

*  User authentication (register, login, token refresh)
*  Manage projects (create, update, delete)
*  Manage tasks with statuses and due dates
*  Search and filter data
*  Provide dashboard stats
*  Fast and scalable REST API

---

## ⚙️ Getting Started

### 1. Clone the repo

```bash
git clone <your-repo-url>
cd backend
```

---

### 2. Create virtual environment

```bash
python -m venv venv
```

Activate it:

**Windows**

```bash
venv\Scripts\activate
```

**Mac/Linux**

```bash
source venv/bin/activate
```

---

### 3. Install dependencies

```bash
pip install -r requirements.txt
```

---

### 4. Run migrations

```bash
python manage.py migrate
```

---

### 5. Start server

```bash
python manage.py runserver
```

API will run at:

```
http://localhost:8000/api/
```

---


##  Authentication

This API uses **JWT tokens**.

### Login flow:

1. Send credentials → get access + refresh tokens
2. Use access token in headers:

```
Authorization: Bearer <token>
```

3. Refresh token when expired

---

##  API Endpoints

### Auth

| Method | Endpoint              | Description   |
| ------ | --------------------- | ------------- |
| POST   | `/api/auth/register/` | Register user |
| POST   | `/api/auth/login/`    | Login         |
| POST   | `/api/auth/refresh/`  | Refresh token |
| GET    | `/api/auth/me/`       | Current user  |

---

### Projects

| Method    | Endpoint              | Description     |
| --------- | --------------------- | --------------- |
| GET       | `/api/projects/`      | List projects   |
| POST      | `/api/projects/`      | Create project  |
| GET       | `/api/projects/{id}/` | Project details |
| PUT/PATCH | `/api/projects/{id}/` | Update          |
| DELETE    | `/api/projects/{id}/` | Delete          |

---

### Tasks

| Method    | Endpoint           | Description  |
| --------- | ------------------ | ------------ |
| GET       | `/api/tasks/`      | List tasks   |
| POST      | `/api/tasks/`      | Create task  |
| GET       | `/api/tasks/{id}/` | Task details |
| PUT/PATCH | `/api/tasks/{id}/` | Update       |
| DELETE    | `/api/tasks/{id}/` | Delete       |

---

##  Running Tests

```bash
python manage.py test
```

Covers:

* Authentication
* Projects CRUD
* Tasks CRUD
* Basic validations

---

##  Project Structure

```bash
backend/
├── core/        # Settings, main config
├── api/         # Models, views, serializers, tests
├── manage.py
└── requirements.txt
```

---

## 📌 Notes

* SQLite is used for development only
* Switch to PostgreSQL for production
* Keep your `.env` file secure

