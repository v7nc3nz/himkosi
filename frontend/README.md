# Himkosi Frontend

React single-page application optimized for Netlify deployment.

## Features
- React 18 with React Router
- JWT authentication with persistent login
- Shopping cart with localStorage
- Responsive design with inline styles
- Admin dashboard for order management
- Real-time order status updates
- Webpack build system with Babel

## Development

```bash
# Install dependencies
npm install

# Start development server (port 5173)
npm run dev

# Build for production
npm run build

# Preview production build
npm start
```

## Environment Variables

For development (.env):
```env
VITE_API_URL=http://localhost:8080
```

For production (Netlify):
```env
VITE_API_URL=https://api.himkosi.yourdomain.com
```

## Netlify Deployment

### Option 1: Manual Upload
1. Run `npm run build`
2. Upload `dist/` folder to Netlify
3. Configure environment variables

### Option 2: Git Integration
1. Connect GitHub repo to Netlify
2. Build command: `npm run build`
3. Publish directory: `dist`
4. Add environment variable: `VITE_API_URL`

## Project Structure

```
src/
├── components/
│   ├── admin/         # Admin-specific components
│   ├── customer/      # Customer-facing components
│   └── common/        # Shared components
├── contexts/          # React contexts (auth)
├── pages/             # Page components
├── services/          # API service layer
├── utils/             # Utility functions
├── App.js             # Main app component
└── index.js           # Entry point
```

## Authentication

- Automatic token handling via axios interceptors
- Persistent login with localStorage
- Role-based access control (customer/admin)
- Automatic logout on token expiry

## Default Admin Account
- Email: `admin@himkosi.local`
- Password: `Admin@12345`

(Created by database seeding script)
