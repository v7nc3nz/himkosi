# WhatsApp Integration (WAHA)

WAHA (WhatsApp HTTP API) provides WhatsApp integration for order notifications.

## Setup

### Docker Deployment
```bash
cd whatsapp/waha
docker compose up -d
```

The service will be available at http://localhost:3000

### Initial Configuration
1. Visit http://localhost:3000/dashboard
2. Create a new session
3. Scan QR code with WhatsApp mobile app
4. Session will be saved and auto-reconnected

### Backend Integration
Configure in backend/.env:
```env
WAHA_URL=http://localhost:3000
WHATSAPP_ADMIN_PHONE=91XXXXXXXXXX
```

## Features
- Automatic order notifications to admin WhatsApp
- Persistent session storage
- Auto-reconnection on container restart
- QR code display in console

## Production Notes
- Use environment variables for phone numbers
- Consider using WhatsApp Business API for production
- Monitor session status regularly
- Backup session data volume

## Troubleshooting
- If QR code doesn't appear, check container logs
- Ensure phone number format is correct (with country code)
- WhatsApp sessions may expire and need re-authentication
