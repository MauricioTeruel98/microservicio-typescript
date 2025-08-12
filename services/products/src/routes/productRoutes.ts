import { Router } from 'express';
import { ProductController } from '../controllers/productController';

const router = Router();

// GET /products - Obtener todos los productos
router.get('/', ProductController.getAllProducts);

// GET /products/:id - Obtener producto por ID
router.get('/:id', ProductController.getProductById);

// POST /products - Crear nuevo producto
router.post('/', ProductController.createProduct);

// PUT /products/:id - Actualizar producto
router.put('/:id', ProductController.updateProduct);

// DELETE /products/:id - Eliminar producto
router.delete('/:id', ProductController.deleteProduct);

export { router as productRoutes }; 