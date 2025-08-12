import { Router } from 'express';
import axios from 'axios';

const router = Router();
const PRODUCT_SERVICE_URL = process.env.PRODUCT_SERVICE_URL || 'http://localhost:3002';

// GET /api/products - Obtener todos los productos
router.get('/', async (req, res) => {
  try {
    const response = await axios.get(`${PRODUCT_SERVICE_URL}/products`);
    res.json(response.data);
  } catch (error: any) {
    console.error('Error al obtener productos:', error.message);
    res.status(error.response?.status || 500).json({
      error: 'Error al obtener productos',
      message: error.response?.data?.message || error.message
    });
  }
});

// GET /api/products/:id - Obtener producto por ID
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const response = await axios.get(`${PRODUCT_SERVICE_URL}/products/${id}`);
    res.json(response.data);
  } catch (error: any) {
    console.error(`Error al obtener producto ${req.params.id}:`, error.message);
    res.status(error.response?.status || 500).json({
      error: 'Error al obtener producto',
      message: error.response?.data?.message || error.message
    });
  }
});

// POST /api/products - Crear nuevo producto
router.post('/', async (req, res) => {
  try {
    const response = await axios.post(`${PRODUCT_SERVICE_URL}/products`, req.body);
    res.status(201).json(response.data);
  } catch (error: any) {
    console.error('Error al crear producto:', error.message);
    res.status(error.response?.status || 500).json({
      error: 'Error al crear producto',
      message: error.response?.data?.message || error.message
    });
  }
});

// PUT /api/products/:id - Actualizar producto
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const response = await axios.put(`${PRODUCT_SERVICE_URL}/products/${id}`, req.body);
    res.json(response.data);
  } catch (error: any) {
    console.error(`Error al actualizar producto ${req.params.id}:`, error.message);
    res.status(error.response?.status || 500).json({
      error: 'Error al actualizar producto',
      message: error.response?.data?.message || error.message
    });
  }
});

// DELETE /api/products/:id - Eliminar producto
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    await axios.delete(`${PRODUCT_SERVICE_URL}/products/${id}`);
    res.status(204).send();
  } catch (error: any) {
    console.error(`Error al eliminar producto ${req.params.id}:`, error.message);
    res.status(error.response?.status || 500).json({
      error: 'Error al eliminar producto',
      message: error.response?.data?.message || error.message
    });
  }
});

export { router as productRoutes }; 