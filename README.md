# RiseUp+ Quotes Admin Dashboard

A modern, responsive admin dashboard built with React for managing the RiseUp+ quotes application.

## Features

✨ **Dashboard Overview**
- Real-time statistics and metrics
- Category distribution visualization
- Recent quotes display
- User activity insights

📝 **Quotes Management**
- Create, read, update, and delete quotes
- Advanced search and filtering
- Category-based organization
- Favorite marking system
- Bulk operations support

👥 **User Management**
- View all users and their activity
- User statistics and insights
- Quote count per user
- Category preferences

🤖 **AI Quote Generator**
- Generate quotes using Claude AI
- Customizable topics and moods
- Save generated quotes directly
- Rate-limited for fair usage

🔐 **Authentication**
- Secure JWT-based authentication
- Protected routes
- Auto-logout on token expiry

## Tech Stack

- **React 18** - UI framework
- **React Router v6** - Navigation
- **Tailwind CSS** - Styling
- **Axios** - API communication
- **React Icons** - Icon library
- **React Toastify** - Notifications

## Prerequisites

- Node.js (v14 or higher)
- npm or yarn
- Running backend API (see backend setup)

## Installation

1. **Extract the zip file**

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Configure environment:**
   ```bash
   cp .env .env
   ```
   
   Update `.env` with your backend API URL:
   ```
   REACT_APP_API_URL=http://localhost:3000/api
   ```

4. **Start the development server:**
   ```bash
   npm start
   ```

   The app will open at `http://localhost:3000`

## Building for Production

```bash
npm run build
```

This creates an optimized production build in the `build` folder.

## Project Structure

```
quotes-admin/
├── public/
│   └── index.html
├── src/
│   ├── components/
│   │   ├── LoadingSpinner.js
│   │   ├── Navbar.js
│   │   ├── ProtectedRoute.js
│   │   └── Sidebar.js
│   ├── context/
│   │   └── AuthContext.js
│   ├── pages/
│   │   ├── AIGenerator.js
│   │   ├── Dashboard.js
│   │   ├── Login.js
│   │   ├── Quotes.js
│   │   └── Users.js
│   ├── services/
│   │   └── api.js
│   ├── App.js
│   ├── index.js
│   └── index.css
├── package.json
├── tailwind.config.js
└── README.md
```

## Usage Guide

### Login
1. Navigate to `/login`
2. Use your registered credentials from the backend
3. You'll be redirected to the dashboard upon successful login

### Managing Quotes
1. Go to **Quotes** section
2. Click **Add Quote** to create new quotes
3. Use search and filters to find specific quotes
4. Click **Edit** to modify existing quotes
5. Click **Delete** to remove quotes
6. Click the star icon to toggle favorites

### Using AI Generator
1. Go to **AI Generator** section
2. Enter a topic (e.g., "success", "innovation")
3. Select a mood (inspirational, motivational, etc.)
4. Choose a category for saving
5. Click **Generate Quote**
6. Review the generated quote
7. Click **Save to Collection** to add it to your quotes

### Viewing Users
1. Go to **Users** section
2. View user statistics and activity
3. Search for specific users
4. See quotes count and preferences per user

## API Integration

The admin dashboard connects to your backend API. Ensure the following endpoints are available:

### Authentication
- `POST /api/auth/login`
- `POST /api/auth/register`
- `GET /api/auth/me`

### Quotes
- `GET /api/quotes`
- `GET /api/quotes/:id`
- `POST /api/quotes`
- `PUT /api/quotes/:id`
- `DELETE /api/quotes/:id`
- `PATCH /api/quotes/:id/favorite`
- `GET /api/quotes/favorites/all`

### AI
- `POST /api/ai/generate-quote`

## Customization

### Changing Colors
Edit `tailwind.config.js` to customize the color scheme:

```javascript
theme: {
  extend: {
    colors: {
      primary: {
        // Your custom colors
      },
    },
  },
}
```

### Adding New Pages
1. Create a new component in `src/pages/`
2. Add a route in `src/App.js`
3. Add a navigation item in `src/components/Sidebar.js`

### Modifying API Base URL
Update the `REACT_APP_API_URL` in your `.env` file

## Deployment

### Vercel
```bash
npm install -g vercel
vercel
```

### Netlify
```bash
npm run build
# Then drag and drop the build folder to Netlify
```

### Traditional Hosting
1. Run `npm run build`
2. Upload the `build` folder to your web server
3. Configure your server to serve `index.html` for all routes

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `REACT_APP_API_URL` | Backend API base URL | `http://localhost:3000/api` |

## Troubleshooting

### "Network Error" on API calls
- Ensure your backend is running
- Check if `REACT_APP_API_URL` is correct
- Verify CORS is enabled on the backend

### "401 Unauthorized" errors
- Your token may have expired - log out and log back in
- Check if JWT_SECRET matches between frontend and backend

### Styling issues
- Run `npm install` to ensure Tailwind is properly installed
- Clear your browser cache
- Check if PostCSS is configured correctly

## Security Notes

- Never commit `.env` files with real credentials
- Use HTTPS in production
- Implement proper authentication on the backend
- Set appropriate CORS policies
- Use environment-specific API URLs

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Open a pull request

## License

MIT License - feel free to use this for your projects!

## Support

For issues or questions:
- Check the backend API documentation
- Review the browser console for errors
- Ensure all dependencies are installed
- Verify environment variables are set correctly

## Recommended Extensions for Backend

To unlock full functionality, consider adding these endpoints to your backend:

### Users Management
```javascript
GET /api/users - Get all users
GET /api/users/:id - Get single user
PUT /api/users/:id - Update user
DELETE /api/users/:id - Delete user
```

### Statistics
```javascript
GET /api/stats/dashboard - Get dashboard statistics
GET /api/stats/quotes - Get quotes statistics
GET /api/stats/users - Get user statistics
```

## Future Enhancements

- [ ] Export quotes to CSV/PDF
- [ ] Bulk import quotes
- [ ] Advanced analytics dashboard
- [ ] User role management (admin/user)
- [ ] Quote sharing and collaboration
- [ ] Email notifications
- [ ] Quote approval workflow
- [ ] Multi-language support

---

Made with ❤️ for RiseUp+ Quotes App
