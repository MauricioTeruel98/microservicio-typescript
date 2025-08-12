import { Router } from 'express';
import axios from 'axios';

const router = Router();
const USER_SERVICE_URL = process.env.USER_SERVICE_URL || 'http://localhost:3001';

// GET /api/users - Obtener todos los usuarios
router.get('/', async (req, res) => {
  try {
    const response = await axios.get(`${USER_SERVICE_URL}/users`);
    res.json(response.data);
  } catch (error: any) {
    console.error('Error al obtener usuarios:', error.message);
    res.status(error.response?.status || 500).json({
      error: 'Error al obtener usuarios',
      message: error.response?.data?.message || error.message
    });
  }
});

// GET /api/users/:id - Obtener usuario por ID
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const response = await axios.get(`${USER_SERVICE_URL}/users/${id}`);
    res.json(response.data);
  } catch (error: any) {
    console.error(`Error al obtener usuario ${req.params.id}:`, error.message);
    res.status(error.response?.status || 500).json({
      error: 'Error al obtener usuario',
      message: error.response?.data?.message || error.message
    });
  }
});

// POST /api/users - Crear nuevo usuario
router.post('/', async (req, res) => {
  try {
    const response = await axios.post(`${USER_SERVICE_URL}/users`, req.body);
    res.status(201).json(response.data);
  } catch (error: any) {
    console.error('Error al crear usuario:', error.message);
    res.status(error.response?.status || 500).json({
      error: 'Error al crear usuario',
      message: error.response?.data?.message || error.message
    });
  }
});

// PUT /api/users/:id - Actualizar usuario
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const response = await axios.put(`${USER_SERVICE_URL}/users/${id}`, req.body);
    res.json(response.data);
  } catch (error: any) {
    console.error(`Error al actualizar usuario ${req.params.id}:`, error.message);
    res.status(error.response?.status || 500).json({
      error: 'Error al actualizar usuario',
      message: error.response?.data?.message || error.message
    });
  }
});

// DELETE /api/users/:id - Eliminar usuario
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    await axios.delete(`${USER_SERVICE_URL}/users/${id}`);
    res.status(204).send();
  } catch (error: any) {
    console.error(`Error al eliminar usuario ${req.params.id}:`, error.message);
    res.status(error.response?.status || 500).json({
      error: 'Error al eliminar usuario',
      message: error.response?.data?.message || error.message
    });
  }
});

export { router as userRoutes }; 