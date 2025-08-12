import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { productRoutes } from './routes/productRoutes';

const app = express();
const PORT = process.env.PORT || 3002;

// Middleware
app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Logging middleware
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - [Products Service] ${req.method} ${req.path}`);
  next();
});

// Health check
app.get('/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    service: 'Products Service',
    timestamp: new Date().toISOString()
  });
});

// Routes
app.use('/products', productRoutes);

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({ 
    error: 'Endpoint no encontrado',
    service: 'Products Service',
    path: req.originalUrl 
  });
});

// Error handler
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error('Error en Products Service:', err);
  res.status(500).json({ 
    error: 'Error interno del servidor',
    service: 'Products Service',
    message: err.message 
  });
});

app.listen(PORT, () => {
  console.log(`📦 Servicio de Productos ejecutándose en http://localhost:${PORT}`);
  console.log(`📊 Health check: http://localhost:${PORT}/health`);
}); 