# Deployment Guide - Appraisal Portal

## Backend (Django) Deployment to EC2/VPS

1. **Clone the repository:**
   ```bash
   git clone <repository_url>
   cd "Faculty and Students Appraisals/backend"
   ```

2. **Set up Virtual Environment:**
   ```bash
   python3 -m venv venv
   source venv/bin/activate
   pip install -r requirements.txt
   ```

3. **Configure Environment Variables:**
   Create a `.env` file in the `backend` directory copying from `.env.example`:
   ```bash
   cp .env.example .env
   # Edit .env and fill in your DB credentials, AWS S3 keys, and SECRET_KEY
   ```

4. **Database Migration:**
   ```bash
   python manage.py makemigrations
   python manage.py migrate
   ```

5. **Create Superuser (Admin):**
   ```bash
   python manage.py createsuperuser
   # Note: the custom user model requires email and username
   ```

6. **Collect Static Files:**
   ```bash
   python manage.py collectstatic --noinput
   ```

7. **Run with Gunicorn (Production):**
   ```bash
   gunicorn appraisal_portal.wsgi:application --bind 0.0.0.0:8000
   ```

8. **Nginx Configuration (Reverse Proxy):**
   ```nginx
   server {
       listen 80;
       server_name api.yourdomain.com;

       location / {
           proxy_pass http://127.0.0.1:8000;
           proxy_set_header Host $host;
           proxy_set_header X-Real-IP $remote_addr;
       }

       location /static/ {
           alias /path/to/backend/staticfiles/;
       }
   }
   ```

---

## Frontend (React) Deployment to Vercel/Netlify/S3

1. **Install Dependencies:**
   ```bash
   cd "Faculty and Students Appraisals/frontend"
   npm install
   ```

2. **Environment Variables:**
   Create a `.env.production` file:
   ```env
   VITE_API_URL=https://api.yourdomain.com
   ```

3. **Build the App:**
   ```bash
   npm run build
   ```

4. **Deploy:**
   - **Vercel/Netlify:** Connect your repository and set the build command to `npm run build` and output directory to `dist`.
   - **AWS S3:** Sync the `dist` folder to an S3 bucket configured for static website hosting.

## Local Development
- Backend: `cd backend && source venv/bin/activate && python manage.py runserver`
- Frontend: `cd frontend && npm run dev`
