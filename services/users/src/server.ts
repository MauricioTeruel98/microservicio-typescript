import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { userRoutes } from './routes/userRoutes';

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Logging middleware
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - [Users Service] ${req.method} ${req.path}`);
  next();
});

// Health check
app.get('/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    service: 'Users Service',
    timestamp: new Date().toISOString()
  });
});

// Routes
app.use('/users', userRoutes);

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({ 
    error: 'Endpoint no encontrado',
    service: 'Users Service',
    path: req.originalUrl 
  });
});

// Error handler
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error('Error en Users Service:', err);
  res.status(500).json({ 
    error: 'Error interno del servidor',
    service: 'Users Service',
    message: err.message 
  });
});

app.listen(PORT, () => {
  console.log(`👥 Servicio de Usuarios ejecutándose en http://localhost:${PORT}`);
  console.log(`📊 Health check: http://localhost:${PORT}/health`);
}); 