# Himkosi Backend

Node.js/Express REST API with MongoDB, JWT authentication, and Stripe payment integration.

## Features
- JWT authentication (customer/admin roles)
- Menu item management (CRUD)
- Order processing with status tracking
- Stripe payment integration
- WhatsApp notifications via WAHA
- Rate limiting and security middleware
- MongoDB with Mongoose ODM

## Quick Start

```bash
# Install dependencies (no ESLint conflicts)
npm install

# Configure environment
cp .env .env.local
# Edit .env.local with your values

# Start development server
npm run dev     # Uses nodemon on port 8080

# Seed database (creates admin user + sample menu)
npm run seed
```

## Environment Variables

```env
PORT=8080
MONGO_URI=mongodb://127.0.0.1:27017/himkosi
JWT_SECRET=your_super_secret_key
CLIENT_URL=https://himkosi.netlify.app
STRIPE_SECRET_KEY=sk_test_your_key
WAHA_URL=http://127.0.0.1:3000
WHATSAPP_ADMIN_PHONE=91XXXXXXXXXX
```

## API Endpoints

### Public
- `GET /api/health` - Health check
- `GET /api/menu` - List menu items
- `POST /api/auth/register` - User registration  
- `POST /api/auth/login` - User login

### Protected (requires JWT)
- `POST /api/orders` - Create new order
- `GET /api/orders/me` - User's order history

### Admin Only
- `POST /api/menu` - Add menu item
- `PATCH /api/menu/:id` - Update menu item
- `DELETE /api/menu/:id` - Delete menu item
- `GET /api/admin/dashboard` - Dashboard statistics
- `GET /api/admin/orders` - All orders
- `PATCH /api/admin/orders/:id` - Update order status

### Webhooks
- `POST /api/webhooks/stripe` - Stripe payment webhook

## Production Deployment

```bash
# VPS deployment
npm ci --production
pm2 start src/app.js --name himkosi-api
```


docker
docker-compose up -d --build

Configure Nginx reverse proxy and SSL certificate.
