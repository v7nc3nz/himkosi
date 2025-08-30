# Himkosi – Food Ordering Menu Web App

Complete full-stack food ordering application built with modern technologies.

## 🎯 Overview

Himkosi is a production-ready food ordering platform featuring:
- **Backend**: Node.js/Express REST API with MongoDB
- **Frontend**: React SPA optimized for Netlify
- **Database**: MongoDB with Mongoose ODM
- **Payments**: Stripe integration ready
- **Notifications**: WhatsApp integration via WAHA
- **Authentication**: JWT-based with role management

## 🏗️ Architecture

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Frontend      │    │   Backend       │    │   Database      │
│   (Netlify)     │◄──►│   (VPS)         │◄──►│   (MongoDB)     │
│   React SPA     │    │   Express API   │    │   Collections   │
└─────────────────┘    └─────────────────┘    └─────────────────┘
                                │
                       ┌─────────────────┐
                       │   WhatsApp      │
                       │   (WAHA Docker) │
                       └─────────────────┘
```

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ 
- MongoDB (local or Atlas)
- Docker (for WhatsApp integration)

### 1. Backend Setup
```bash
cd backend
npm install
cp .env .env.local  # Configure your environment
npm run dev         # Starts on port 8080
```

### 2. Database Seeding
```bash
node database/seed.js
```
Creates admin user and sample menu items.

### 3. Frontend Setup
```bash
cd frontend
npm install
# Set VITE_API_URL=http://localhost:8080 in .env
npm run dev         # Starts on port 5173
```

### 4. WhatsApp Integration (Optional)
```bash
cd whatsapp/waha
docker compose up -d
# Visit http://localhost:3000 and scan QR code
```

## 🌐 Production Deployment

### VPS Backend Deployment

1. **Server Setup (Ubuntu)**
```bash
# Update system and install dependencies
sudo apt update && sudo apt install -y nodejs npm mongodb nginx
sudo npm install -g pm2

# Clone and setup project
git clone <your-repo>
cd himkosi/backend
npm ci --production
```

2. **Environment Configuration**
```bash
# Configure production environment
cp .env .env.production
# Edit with production values (MongoDB URI, JWT secret, etc.)
```

3. **Process Management**
```bash
# Start with PM2
pm2 start src/app.js --name himkosi-api
pm2 save
pm2 startup
```

4. **Nginx Reverse Proxy**
```nginx
server {
    server_name api.himkosi.yourdomain.com;
    location / {
        proxy_pass http://127.0.0.1:8080;
        proxy_set_header Host $host;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

5. **SSL Certificate**
```bash
sudo certbot --nginx -d api.himkosi.yourdomain.com
```

### Netlify Frontend Deployment

1. **Build Configuration**
   - Build command: `npm run build`
   - Publish directory: `dist`
   - Node version: 18

2. **Environment Variables**
```env
VITE_API_URL=https://api.himkosi.yourdomain.com
```

3. **Deploy Options**
   - **Git Integration**: Connect repository for auto-deploy
   - **Manual**: Upload `dist/` folder after `npm run build`

## 🔧 Configuration

### Backend Environment Variables
```env
PORT=8080
MONGO_URI=mongodb://127.0.0.1:27017/himkosi
JWT_SECRET=your_super_secret_key_change_in_production
CLIENT_URL=https://himkosi.netlify.app
STRIPE_SECRET_KEY=sk_live_your_stripe_key
NODE_ENV=production
WAHA_URL=http://127.0.0.1:3000
WHATSAPP_ADMIN_PHONE=91XXXXXXXXXX
RATE_LIMIT_WINDOW_MS=60000
RATE_LIMIT_MAX=120
```

### Frontend Environment Variables
```env
VITE_API_URL=https://api.himkosi.yourdomain.com
```

## 📱 Features

### Customer Features
- ✅ Browse menu by categories
- ✅ Add items to cart with quantity control
- ✅ User registration and login
- ✅ Secure checkout process
- ✅ Multiple payment options (COD, Stripe)
- ✅ Order history and tracking
- ✅ Responsive mobile-friendly design

### Admin Features
- ✅ Dashboard with sales statistics
- ✅ Order management with status updates
- ✅ Menu item CRUD operations
- ✅ Real-time order notifications
- ✅ Payment status tracking

### Technical Features
- ✅ JWT authentication with role-based access
- ✅ Rate limiting and security middleware
- ✅ Input validation with Zod
- ✅ Error handling and logging
- ✅ CORS configuration
- ✅ MongoDB indexing for performance
- ✅ Docker containerization ready

## 🔐 Security

- **Authentication**: JWT tokens with 7-day expiry
- **Authorization**: Role-based access control
- **Rate Limiting**: 120 requests per minute per IP
- **Input Validation**: Zod schema validation
- **Security Headers**: Helmet.js middleware
- **CORS**: Configured for specific origins
- **Password Hashing**: bcrypt with salt rounds
- **Environment Variables**: Sensitive data externalized

## 📊 API Documentation

### Public Endpoints
- `GET /api/health` - Health check
- `GET /api/menu` - List menu items
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login

### Protected Endpoints (Requires JWT)
- `POST /api/orders` - Create new order
- `GET /api/orders/me` - User's order history

### Admin Endpoints (Requires Admin Role)
- `POST /api/menu` - Add menu item
- `PATCH /api/menu/:id` - Update menu item
- `DELETE /api/menu/:id` - Delete menu item
- `GET /api/admin/dashboard` - Dashboard statistics
- `GET /api/admin/orders` - All orders
- `PATCH /api/admin/orders/:id` - Update order status

### Webhooks
- `POST /api/webhooks/stripe` - Stripe payment webhook

## 🧪 Default Test Account

```
Email: admin@himkosi.local
Password: Admin@12345
Role: admin
```

## 📝 Development Notes

### Database Schema
- **Users**: Authentication and profile data
- **MenuItems**: Food items with categories and pricing  
- **Orders**: Order details with status tracking
- All models include timestamps and proper indexing

### File Structure
```
himkosi/
├── backend/          # Express API server
│   ├── src/
│   │   ├── controllers/    # Request handlers
│   │   ├── models/         # MongoDB models
│   │   ├── routes/         # API routes
│   │   ├── middleware/     # Auth & validation
│   │   ├── services/       # External integrations
│   │   └── utils/          # Utilities
│   └── package.json
├── frontend/         # React SPA
│   ├── src/
│   │   ├── components/     # React components
│   │   ├── pages/          # Page components
│   │   ├── contexts/       # React contexts
│   │   ├── services/       # API clients
│   │   └── utils/          # Client utilities
│   └── package.json
├── database/         # Database utilities
│   └── seed.js            # Sample data
├── whatsapp/         # WhatsApp integration
│   └── waha/              # WAHA Docker setup
└── README.md
```

## 🔄 Versioning & Updates

- **Database Migrations**: Manual schema updates via MongoDB
- **API Versioning**: Currently v1, expand with `/api/v2` as needed
- **Frontend Updates**: Build and redeploy to Netlify
- **Dependencies**: Regular security updates recommended

## 🐛 Troubleshooting

### Common Issues

1. **CORS Errors**: Check CLIENT_URL environment variable
2. **Database Connection**: Verify MongoDB URI and network access
3. **JWT Issues**: Ensure JWT_SECRET is set and consistent
4. **WhatsApp Not Working**: Check WAHA container logs and session status

### Development Tips

1. Use `npm run dev` for development with auto-reload
2. Check browser network tab for API errors
3. Monitor backend logs for detailed error information
4. Use MongoDB Compass for database inspection

## 📄 License

MIT License - Feel free to use for commercial projects.

---

**Built with ❤️ for food businesses everywhere**

Need help? Check the README files in individual directories for detailed setup instructions.
