import { Request, Response } from 'express';
import fs from 'fs/promises';
import path from 'path';
import { User, CreateUserRequest, UpdateUserRequest } from '../models/User';

const DATA_FILE = path.join(__dirname, '../../../../data/users.json');

export class UserController {
  // Obtener todos los usuarios
  static async getAllUsers(req: Request, res: Response): Promise<void> {
    try {
      const data = await fs.readFile(DATA_FILE, 'utf-8');
      const users: User[] = JSON.parse(data);
      res.json(users);
    } catch (error) {
      console.error('Error al leer usuarios:', error);
      res.status(500).json({ 
        error: 'Error al obtener usuarios',
        message: 'No se pudieron cargar los usuarios' 
      });
    }
  }

  // Obtener usuario por ID
  static async getUserById(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const data = await fs.readFile(DATA_FILE, 'utf-8');
      const users: User[] = JSON.parse(data);
      
      const user = users.find(u => u.id === id);
      
      if (!user) {
        res.status(404).json({ 
          error: 'Usuario no encontrado',
          message: `No existe un usuario con el ID ${id}` 
        });
        return;
      }
      
      res.json(user);
    } catch (error) {
      console.error('Error al obtener usuario:', error);
      res.status(500).json({ 
        error: 'Error al obtener usuario',
        message: 'No se pudo cargar el usuario' 
      });
    }
  }

  // Crear nuevo usuario
  static async createUser(req: Request, res: Response): Promise<void> {
    try {
      const userData: CreateUserRequest = req.body;
      
      // Validaciones básicas
      if (!userData.name || !userData.email || !userData.age) {
        res.status(400).json({ 
          error: 'Datos incompletos',
          message: 'Nombre, email y edad son requeridos' 
        });
        return;
      }

      if (userData.age < 0 || userData.age > 150) {
        res.status(400).json({ 
          error: 'Edad inválida',
          message: 'La edad debe estar entre 0 y 150 años' 
        });
        return;
      }

      const data = await fs.readFile(DATA_FILE, 'utf-8');
      const users: User[] = JSON.parse(data);
      
      // Verificar si el email ya existe
      const existingUser = users.find(u => u.email === userData.email);
      if (existingUser) {
        res.status(409).json({ 
          error: 'Email duplicado',
          message: 'Ya existe un usuario con ese email' 
        });
        return;
      }

      // Generar nuevo ID
      const newId = (users.length + 1).toString();
      
      const newUser: User = {
        id: newId,
        name: userData.name,
        email: userData.email,
        age: userData.age,
        createdAt: new Date().toISOString()
      };

      users.push(newUser);
      
      await fs.writeFile(DATA_FILE, JSON.stringify(users, null, 2));
      
      res.status(201).json(newUser);
    } catch (error) {
      console.error('Error al crear usuario:', error);
      res.status(500).json({ 
        error: 'Error al crear usuario',
        message: 'No se pudo crear el usuario' 
      });
    }
  }

  // Actualizar usuario
  static async updateUser(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const updateData: UpdateUserRequest = req.body;
      
      const data = await fs.readFile(DATA_FILE, 'utf-8');
      const users: User[] = JSON.parse(data);
      
      const userIndex = users.findIndex(u => u.id === id);
      
      if (userIndex === -1) {
        res.status(404).json({ 
          error: 'Usuario no encontrado',
          message: `No existe un usuario con el ID ${id}` 
        });
        return;
      }

      // Validaciones
      if (updateData.age !== undefined && (updateData.age < 0 || updateData.age > 150)) {
        res.status(400).json({ 
          error: 'Edad inválida',
          message: 'La edad debe estar entre 0 y 150 años' 
        });
        return;
      }

      // Verificar email duplicado si se está actualizando
      if (updateData.email) {
        const existingUser = users.find(u => u.email === updateData.email && u.id !== id);
        if (existingUser) {
          res.status(409).json({ 
            error: 'Email duplicado',
            message: 'Ya existe otro usuario con ese email' 
          });
          return;
        }
      }

      // Actualizar usuario
      users[userIndex] = {
        ...users[userIndex],
        ...updateData
      };

      await fs.writeFile(DATA_FILE, JSON.stringify(users, null, 2));
      
      res.json(users[userIndex]);
    } catch (error) {
      console.error('Error al actualizar usuario:', error);
      res.status(500).json({ 
        error: 'Error al actualizar usuario',
        message: 'No se pudo actualizar el usuario' 
      });
    }
  }

  // Eliminar usuario
  static async deleteUser(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      
      const data = await fs.readFile(DATA_FILE, 'utf-8');
      const users: User[] = JSON.parse(data);
      
      const userIndex = users.findIndex(u => u.id === id);
      
      if (userIndex === -1) {
        res.status(404).json({ 
          error: 'Usuario no encontrado',
          message: `No existe un usuario con el ID ${id}` 
        });
        return;
      }

      users.splice(userIndex, 1);
      
      await fs.writeFile(DATA_FILE, JSON.stringify(users, null, 2));
      
      res.status(204).send();
    } catch (error) {
      console.error('Error al eliminar usuario:', error);
      res.status(500).json({ 
        error: 'Error al eliminar usuario',
        message: 'No se pudo eliminar el usuario' 
      });
    }
  }
} 