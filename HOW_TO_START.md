# How to Start Krishisadhan Application

## Quick Start Guide

### Step 1: Start React Frontend (Most Important)
1. Open PowerShell/Command Prompt
2. Navigate to frontend:
   ```
   cd C:\Users\laadr\Desktop\Kisosadhan\Krishisadhan\frontend
   ```
3. Start React server:
   ```
   npm run dev
   ```
4. ✅ Frontend will be available at: http://localhost:5173

### Step 2: Start Django Backend (Optional)
1. Open another PowerShell window
2. Navigate to backend:
   ```
   cd C:\Users\laadr\Desktop\Kisosadhan\Krishisadhan\backend\server
   ```
3. Activate virtual environment:
   ```
   venv\Scripts\activate
   ```
4. Start Django server:
   ```
   python manage.py runserver
   ```
5. ✅ Backend will be available at: http://localhost:8000

## Important Notes

### Frontend Works Independently!
- **The Rent page now shows sample equipment data even without the backend**
- All equipment listings with images, prices, and details are visible
- Add to cart, availability check, and booking flow work with sample data
- The app is fully functional for demonstration purposes

### What Works Without Backend:
- ✅ Browse all equipment listings (6 sample items)
- ✅ Search and filter equipment
- ✅ Check availability (simulated)
- ✅ Add items to cart
- ✅ Complete booking flow with sample data
- ✅ Digital signature and payment process
- ✅ Dashboard showing sample bookings

### What Requires Backend:
- Real equipment data from database
- User authentication (signup/login)
- Actual booking persistence
- Equipment listing creation (Hire page)

## Troubleshooting

### If equipment listings don't show:
1. Make sure React server is running on port 5173
2. Clear browser cache and refresh
3. Check browser console for any errors
4. The sample data should load automatically

### If you see "No equipment found":
- The sample data fallback should activate automatically
- Check if React server is running properly
- Try refreshing the page

### If servers won't start:
- Make sure ports 5173 and 8000 are not in use
- For React: Run `npm install` in frontend directory first
- For Django: Make sure virtual environment is activated

## Access Your Application
1. **Main App**: http://localhost:5173
2. **Browse Equipment**: http://localhost:5173/rent
3. **List Equipment**: http://localhost:5173/hire
4. **Dashboard**: http://localhost:5173/dashboard

The application now works seamlessly with or without the Django backend!
