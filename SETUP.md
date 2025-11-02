# Quick Setup Guide

## Getting Started in 5 Minutes

### Step 1: Extract and Install
```bash
# Extract the zip file
unzip quotes-admin.zip

# Navigate to the directory
cd quotes-admin

# Install dependencies (this may take a few minutes)
npm install
```

### Step 2: Configure Backend Connection
```bash
# Copy the environment template
cp .env .env

# Edit .env and set your backend URL
# For local development:
REACT_APP_API_URL=http://localhost:3000/api

# For production:
REACT_APP_API_URL=https://your-backend-api.com/api
```

### Step 3: Start the Application
```bash
# Start the development server
npm start
```

The admin dashboard will open automatically at `http://localhost:3000`

### Step 4: Login
Use the credentials you registered in your backend:
- Email: your-email@example.com
- Password: your-password

## First Steps After Login

1. **Dashboard**: View overall statistics
2. **Quotes**: Start adding your first quotes
3. **AI Generator**: Try generating AI-powered quotes
4. **Users**: View user activity

## Troubleshooting

### Cannot Connect to Backend
- Make sure your backend server is running
- Check the `REACT_APP_API_URL` in `.env`
- Verify CORS is enabled on your backend

### Port 3000 Already in Use
```bash
# Use a different port
PORT=3001 npm start
```

### Build Errors
```bash
# Clear cache and reinstall
rm -rf node_modules package-lock.json
npm install
```

## Production Build

When ready to deploy:
```bash
npm run build
```

This creates a `build` folder ready for deployment.

## Need Help?

- Check README.md for detailed documentation
- Review the backend API documentation
- Ensure all environment variables are set
- Check browser console for errors

## Quick Tips

1. **First Time Setup**: Create a test quote to verify everything works
2. **AI Generator**: Requires ANTHROPIC_API_KEY in your backend .env
3. **Mobile**: Dashboard is fully responsive - test on mobile devices
4. **Performance**: Use production build for better performance

Enjoy managing your quotes! 🚀
