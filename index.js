import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import { existsSync } from 'fs';
import clientsRouter from './backend/routes/clients.js';
import productsRouter from './backend/routes/products.js';
import servicesRouter from './backend/routes/services.js';
import invoicesRouter from './backend/routes/invoices.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

// CORS Configuration - Allow GitHub Pages
const allowedOrigins = [
  'https://prathammevada23.github.io',
  'http://localhost:8080',
  'http://localhost:5173'
];

app.use(cors({
  origin: function(origin, callback) {
    // Allow requests with no origin (like mobile apps or curl requests)
    if (!origin) return callback(null, true);
    
    if (allowedOrigins.some(allowedOrigin => origin.startsWith(allowedOrigin))) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true
}));

// Body parsing middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// API Routes
app.use('/api/clients', clientsRouter);
app.use('/api/products', productsRouter);
app.use('/api/services', servicesRouter);
app.use('/api/invoices', invoicesRouter);

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Textile Invoice Buddy API is running' });
});

// Root endpoint - API info
app.get('/', (req, res) => {
  res.json({
    name: 'Textile Invoice Buddy API',
    version: '1.0.0',
    endpoints: {
      health: '/api/health',
      clients: '/api/clients',
      products: '/api/products',
      services: '/api/services',
      invoices: '/api/invoices'
    }
  });
});

// Serve static files from the dist directory (only if it exists - for local testing)
const distPath = path.join(__dirname, 'dist');
if (existsSync(distPath)) {
  app.use(express.static(distPath));
  
  // Handle client-side routing - send all requests to index.html
  app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, 'dist', 'index.html'));
  });
}

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
  console.log(`API available at http://localhost:${PORT}/api`);
});
