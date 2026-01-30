# Textile Invoice Buddy - Deployment Guide

## Setup Complete! ✓

Your frontend and backend are now configured to work together.

## What's Been Done:

### 1. Frontend Configuration
- ✓ Updated `vite.config.ts` with GitHub Pages base path: `/Textile-invoice-buddy/`
- ✓ Created environment variable configuration (`.env.local`)
- ✓ Installed `axios` for HTTP requests
- ✓ Created API service layer in `src/services/`
- ✓ Created API client in `src/lib/api.ts`

### 2. Backend Configuration
- ✓ Updated `index.js` with Express server and API routes
- ✓ Configured CORS to allow GitHub Pages origin
- ✓ Created API routes for: clients, products, services, invoices
- ✓ Installed `cors` package

## Next Steps:

### Deploy Backend to Render:
1. Commit and push all changes to your GitHub repository:
   ```bash
   git add .
   git commit -m "Add backend API and connect frontend"
   git push origin main
   ```

2. In your Render dashboard:
   - Go to your service: https://textile-invoice-buddy.onrender.com
   - Ensure it's set to auto-deploy from your main branch
   - Wait for the deployment to complete

### Deploy Frontend to GitHub Pages:
1. Build your frontend for production:
   ```bash
   npm run build
   ```

2. Deploy to GitHub Pages (if using gh-pages):
   ```bash
   npm install -D gh-pages
   npx gh-pages -d dist
   ```
   
   OR manually:
   - Go to your GitHub repository settings
   - Navigate to Pages section
   - Select source branch (usually `gh-pages`)
   - Save

### Test the Connection:
1. Visit your GitHub Pages site: https://prathammevada23.github.io/Textile-invoice-buddy/
2. Open browser DevTools Console (F12)
3. You should see API requests being logged
4. Test creating a client/product/invoice

## API Endpoints:

Your backend now has these endpoints:
- `GET/POST /api/clients` - Manage clients
- `GET/POST /api/products` - Manage products
- `GET/POST /api/services` - Manage services
- `GET/POST /api/invoices` - Manage invoices
- `GET /api/health` - Health check

## Environment Variables:

**Frontend (.env.local):**
```
VITE_API_URL=https://textile-invoice-buddy.onrender.com/api
```

**Backend (Render):**
No additional env vars needed currently.

## Important Notes:

1. **Data Storage**: Currently using in-memory storage. Data will reset when Render restarts the server.
2. **Next Step**: Consider adding a database (MongoDB, PostgreSQL) for persistent storage.
3. **CORS**: Configured to allow requests from your GitHub Pages URL.

## Troubleshooting:

If you encounter CORS errors:
- Check that your GitHub Pages URL matches the one in `index.js`
- Ensure your Render backend is running

If API requests fail:
- Check browser console for errors
- Verify the backend is deployed and running on Render
- Test the health endpoint: https://textile-invoice-buddy.onrender.com/api/health

## Usage in Your Code:

To use the API services in your components:

```typescript
import { clientsService } from '@/services';

// Get all clients
const clients = await clientsService.getAll();

// Create a client
const newClient = await clientsService.create({
  name: 'John Doe',
  email: 'john@example.com',
  phone: '1234567890'
});
```

---

Need help? Check the console logs or API responses for error messages.
