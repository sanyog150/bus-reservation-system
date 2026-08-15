# Online Bus Reservation System (VeloxBus)

Full-stack intercity bus reservation platform built with **Django REST Framework (Backend)**, **Neon Serverless PostgreSQL (Database)**, **SimpleJWT (Auth)**, and **React.js + Tailwind CSS (Frontend)**.

---

## Features

### Passenger Features
- **User Authentication**: Register & Login with JWT token management.
- **Route Search**: Filter buses by Source, Destination, and Travel Date.
- **Interactive Seat Map**: Real-time seat layout visualizer for **Seater** and **Sleeper** (Lower/Upper deck) buses.
- **Atomic Booking**: Concurrency-safe seat reservations (`select_for_update`) to prevent double-booking race conditions.
- **Mock Payment Gateway**: Step-by-step UPI/Card/NetBanking checkout simulation.
- **E-Ticket PDF Download**: Dynamic ReportLab PDF ticket generation featuring PNR code, passenger manifest, and route details.
- **My Bookings History**: View active/past bookings and request 1-click ticket cancellation with automated refund tracking.

### Admin / Operator Features
- **Admin Dashboard**: System analytics including total revenue, confirmed bookings, active buses, and schedules.
- **Fleet Management**: Add, view, and delete intercity buses with amenities and seat layouts.
- **Route Management**: Define source/destination cities, distance (KM), and estimated duration.
- **Schedule Publisher**: Publish bus travel schedules with departure/arrival times and ticket fare.

---

## Tech Stack

- **Backend**: Python 3.13, Django 5, Django REST Framework, SimpleJWT, `dj-database-url`, `psycopg2-binary`, ReportLab.
- **Database**: Neon Serverless PostgreSQL (`postgresql://...sslmode=require`).
- **Frontend**: React 18, Vite, Tailwind CSS, Lucide Icons, Axios, React Router v6.

---

## Project Structure

```
BRS - Bus Reservation System/
├── backend/
│   ├── api/
│   │   ├── models.py           # User, Bus, Route, Schedule, Seat, Booking, Passenger, Payment
│   │   ├── views.py            # REST API ViewSets, Atomic Booking, PDF Ticket Generator, Admin Stats
│   │   ├── serializers.py      # DRF Serializers & Validation
│   │   ├── permissions.py      # Custom DRF Permissions (IsAdminUserRole, IsBookingOwnerOrAdmin)
│   │   ├── tests.py            # Comprehensive Unit Tests
│   │   └── management/
│   │       └── commands/
│   │           └── seed_data.py # Sample database seed command
│   ├── bus_reservation/        # Settings & Root URLs
│   ├── .env                    # Neon Database URL & Django Secret Key
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── api/                # Axios instance with JWT interceptors
│   │   ├── components/         # Navbar, Footer, SeatMap, PaymentModal, Toast
│   │   ├── context/            # AuthContext
│   │   ├── pages/              # Home, BusList, Checkout, Confirmation, MyBookings, Login, Register, AdminDashboard
│   │   ├── App.jsx
│   │   └── index.css
│   └── package.json
└── README.md
```

---

## Setup & Local Installation

### 1. Database Setup (Neon PostgreSQL)

1. Sign in to your [Neon Console](https://neon.tech) and create a database branch.
2. Copy your connection string:
   ```
   postgresql://<user>:<password>@<host>/<dbname>?sslmode=require
   ```
3. Create a `.env` file in the `backend/` directory:
   ```env
   DATABASE_URL=postgresql://<user>:<password>@<host>/<dbname>?sslmode=require
   SECRET_KEY=your-custom-django-secret-key
   DEBUG=True
   ALLOWED_HOSTS=localhost,127.0.0.1
   ```

---

### 2. Backend Setup (Django REST Framework)

1. Navigate to `backend/`:
   ```bash
   cd backend
   ```
2. Create and activate a Python virtual environment:
   ```bash
   python -m venv venv
   # On Windows:
   .\venv\Scripts\activate
   # On macOS/Linux:
   source venv/bin/activate
   ```
3. Install backend dependencies:
   ```bash
   pip install -r requirements.txt
   ```
4. Run migrations against Neon PostgreSQL:
   ```bash
   python manage.py makemigrations api
   python manage.py migrate
   ```
5. Seed initial demo data (buses, routes, schedules, seat maps, admin & passenger users):
   ```bash
   python manage.py seed_data
   ```
6. Run unit tests:
   ```bash
   python manage.py test api
   ```
7. Start the Django backend development server:
   ```bash
   python manage.py runserver 8000
   ```
   - API Base URL: `http://127.0.0.1:8000/api/`
   - Django Admin: `http://127.0.0.1:8000/admin/`

#### Demo Credentials (Created by `seed_data`):
- **Passenger**: `john_doe` / `passenger123`
- **Admin**: `admin` / `admin123`

---

### 3. Frontend Setup (React + Vite)

1. Navigate to `frontend/`:
   ```bash
   cd frontend
   ```
2. Install frontend dependencies:
   ```bash
   npm install
   ```
3. Start the Vite development server:
   ```bash
   npm run dev
   ```
4. Open `http://localhost:5173` in your browser.

---

## Key API Endpoints

| Method | Endpoint | Description | Access |
|---|---|---|---|
| POST | `/api/auth/register/` | Register new user account | Public |
| POST | `/api/auth/login/` | Obtain JWT access & refresh tokens | Public |
| GET | `/api/auth/profile/` | Fetch authenticated user profile | Authenticated |
| GET | `/api/buses/` | List all buses | Public |
| POST | `/api/buses/` | Create a new bus | Admin Only |
| GET | `/api/schedules/?source=&destination=&date=` | Search intercity bus schedules | Public |
| GET | `/api/schedules/<id>/seats/` | Get real-time seat map & availability | Public |
| POST | `/api/bookings/` | Create atomic booking (prevents double booking) | Authenticated |
| POST | `/api/bookings/<id>/cancel/` | Cancel booking & trigger refund | Owner / Admin |
| GET | `/api/tickets/<id>/download/` | Download official PDF E-ticket | Owner / Admin |
| GET | `/api/admin/dashboard/` | Revenue & booking analytics | Admin Only |

---

## Verification & Race Condition Protection

The system prevents concurrent seat reservation conflicts using database row-level locking:
```python
with transaction.atomic():
    seats_to_book = list(
        Seat.objects.select_for_update().filter(
            schedule=schedule,
            seat_number__in=requested_seat_numbers
        )
    )
    # Check and lock seat status atomically
```
If two passengers attempt to reserve the exact same seat simultaneously, the transaction lock ensures only one request succeeds while returning a clean `409 Conflict` error to the other.
