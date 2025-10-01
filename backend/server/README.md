# Krishi Sadhan Backend

Django REST API for farmer equipment rental platform.

## Setup

1. **Install dependencies:**
   ```bash
   python -m venv .venv
   .\.venv\Scripts\activate  # Windows
   pip install -r requirements.txt
   ```

2. **Configure environment:**
   - Copy `.env.example` to `.env`
   - Update PostgreSQL credentials in `.env`

3. **Database setup:**
   ```bash
   python manage.py migrate
   python manage.py createsuperuser  # Optional
   ```

4. **Run development server:**
   ```bash
   python manage.py runserver 0.0.0.0:8000
   ```

## API Endpoints

- `POST /api/auth/signup/` - User registration
- `POST /api/auth/login/` - JWT login
- `POST /api/auth/refresh/` - Refresh JWT token
- `GET /api/auth/me/` - Get current user (authenticated)

## Environment Variables

- `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD` - PostgreSQL connection
- `CORS_ALLOWED_ORIGINS` - Frontend origins (comma-separated)
- `JWT_ACCESS_MIN`, `JWT_REFRESH_DAYS` - Token lifetimes
