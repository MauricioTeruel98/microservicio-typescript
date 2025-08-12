import { Router } from 'express';
import axios from 'axios';

const router = Router();
const AUTH_SERVICE_URL = process.env.AUTH_SERVICE_URL || 'http://localhost:3003';

// POST /api/auth/login - Iniciar sesión
router.post('/login', async (req, res) => {
  try {
    const response = await axios.post(`${AUTH_SERVICE_URL}/auth/login`, req.body);
    res.json(response.data);
  } catch (error: any) {
    console.error('Error en login:', error.message);
    res.status(error.response?.status || 500).json({
      error: 'Error en autenticación',
      message: error.response?.data?.message || error.message
    });
  }
});

// POST /api/auth/register - Registrar usuario
router.post('/register', async (req, res) => {
  try {
    const response = await axios.post(`${AUTH_SERVICE_URL}/auth/register`, req.body);
    res.status(201).json(response.data);
  } catch (error: any) {
    console.error('Error en registro:', error.message);
    res.status(error.response?.status || 500).json({
      error: 'Error en registro',
      message: error.response?.data?.message || error.message
    });
  }
});

// POST /api/auth/verify - Verificar token
router.post('/verify', async (req, res) => {
  try {
    const response = await axios.post(`${AUTH_SERVICE_URL}/auth/verify`, req.body, {
      headers: req.headers
    });
    res.json(response.data);
  } catch (error: any) {
    console.error('Error en verificación:', error.message);
    res.status(error.response?.status || 500).json({
      error: 'Error en verificación',
      message: error.response?.data?.message || error.message
    });
  }
});

// GET /api/auth/me - Obtener usuario actual
router.get('/me', async (req, res) => {
  try {
    const response = await axios.get(`${AUTH_SERVICE_URL}/auth/me`, {
      headers: req.headers
    });
    res.json(response.data);
  } catch (error: any) {
    console.error('Error al obtener usuario:', error.message);
    res.status(error.response?.status || 500).json({
      error: 'Error al obtener usuario',
      message: error.response?.data?.message || error.message
    });
  }
});

export { router as authRoutes }; 