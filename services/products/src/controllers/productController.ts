import { Request, Response } from 'express';
import fs from 'fs/promises';
import path from 'path';
import { Product, CreateProductRequest, UpdateProductRequest } from '../models/Product';

const DATA_FILE = path.join(__dirname, '../../../../data/products.json');

export class ProductController {
  // Obtener todos los productos
  static async getAllProducts(req: Request, res: Response): Promise<void> {
    try {
      const data = await fs.readFile(DATA_FILE, 'utf-8');
      const products: Product[] = JSON.parse(data);
      res.json(products);
    } catch (error) {
      console.error('Error al leer productos:', error);
      res.status(500).json({ 
        error: 'Error al obtener productos',
        message: 'No se pudieron cargar los productos' 
      });
    }
  }

  // Obtener producto por ID
  static async getProductById(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const data = await fs.readFile(DATA_FILE, 'utf-8');
      const products: Product[] = JSON.parse(data);
      
      const product = products.find(p => p.id === id);
      
      if (!product) {
        res.status(404).json({ 
          error: 'Producto no encontrado',
          message: `No existe un producto con el ID ${id}` 
        });
        return;
      }
      
      res.json(product);
    } catch (error) {
      console.error('Error al obtener producto:', error);
      res.status(500).json({ 
        error: 'Error al obtener producto',
        message: 'No se pudo cargar el producto' 
      });
    }
  }

  // Crear nuevo producto
  static async createProduct(req: Request, res: Response): Promise<void> {
    try {
      const productData: CreateProductRequest = req.body;
      
      // Validaciones básicas
      if (!productData.name || !productData.description || !productData.category) {
        res.status(400).json({ 
          error: 'Datos incompletos',
          message: 'Nombre, descripción y categoría son requeridos' 
        });
        return;
      }

      if (productData.price < 0) {
        res.status(400).json({ 
          error: 'Precio inválido',
          message: 'El precio debe ser mayor o igual a 0' 
        });
        return;
      }

      if (productData.stock < 0) {
        res.status(400).json({ 
          error: 'Stock inválido',
          message: 'El stock debe ser mayor o igual a 0' 
        });
        return;
      }

      const data = await fs.readFile(DATA_FILE, 'utf-8');
      const products: Product[] = JSON.parse(data);
      
      // Verificar si el nombre ya existe
      const existingProduct = products.find(p => p.name.toLowerCase() === productData.name.toLowerCase());
      if (existingProduct) {
        res.status(409).json({ 
          error: 'Producto duplicado',
          message: 'Ya existe un producto con ese nombre' 
        });
        return;
      }

      // Generar nuevo ID
      const newId = (products.length + 1).toString();
      
      const newProduct: Product = {
        id: newId,
        name: productData.name,
        price: productData.price,
        description: productData.description,
        category: productData.category,
        stock: productData.stock,
        createdAt: new Date().toISOString()
      };

      products.push(newProduct);
      
      await fs.writeFile(DATA_FILE, JSON.stringify(products, null, 2));
      
      res.status(201).json(newProduct);
    } catch (error) {
      console.error('Error al crear producto:', error);
      res.status(500).json({ 
        error: 'Error al crear producto',
        message: 'No se pudo crear el producto' 
      });
    }
  }

  // Actualizar producto
  static async updateProduct(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const updateData: UpdateProductRequest = req.body;
      
      const data = await fs.readFile(DATA_FILE, 'utf-8');
      const products: Product[] = JSON.parse(data);
      
      const productIndex = products.findIndex(p => p.id === id);
      
      if (productIndex === -1) {
        res.status(404).json({ 
          error: 'Producto no encontrado',
          message: `No existe un producto con el ID ${id}` 
        });
        return;
      }

      // Validaciones
      if (updateData.price !== undefined && updateData.price < 0) {
        res.status(400).json({ 
          error: 'Precio inválido',
          message: 'El precio debe ser mayor o igual a 0' 
        });
        return;
      }

      if (updateData.stock !== undefined && updateData.stock < 0) {
        res.status(400).json({ 
          error: 'Stock inválido',
          message: 'El stock debe ser mayor o igual a 0' 
        });
        return;
      }

      // Verificar nombre duplicado si se está actualizando
      if (updateData.name) {
        const existingProduct = products.find(p => 
          p.name.toLowerCase() === updateData.name!.toLowerCase() && p.id !== id
        );
        if (existingProduct) {
          res.status(409).json({ 
            error: 'Producto duplicado',
            message: 'Ya existe otro producto con ese nombre' 
          });
          return;
        }
      }

      // Actualizar producto
      products[productIndex] = {
        ...products[productIndex],
        ...updateData
      };

      await fs.writeFile(DATA_FILE, JSON.stringify(products, null, 2));
      
      res.json(products[productIndex]);
    } catch (error) {
      console.error('Error al actualizar producto:', error);
      res.status(500).json({ 
        error: 'Error al actualizar producto',
        message: 'No se pudo actualizar el producto' 
      });
    }
  }

  // Eliminar producto
  static async deleteProduct(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      
      const data = await fs.readFile(DATA_FILE, 'utf-8');
      const products: Product[] = JSON.parse(data);
      
      const productIndex = products.findIndex(p => p.id === id);
      
      if (productIndex === -1) {
        res.status(404).json({ 
          error: 'Producto no encontrado',
          message: `No existe un producto con el ID ${id}` 
        });
        return;
      }

      products.splice(productIndex, 1);
      
      await fs.writeFile(DATA_FILE, JSON.stringify(products, null, 2));
      
      res.status(204).send();
    } catch (error) {
      console.error('Error al eliminar producto:', error);
      res.status(500).json({ 
        error: 'Error al eliminar producto',
        message: 'No se pudo eliminar el producto' 
      });
    }
  }
} 