import { Request, Response } from 'express';
import fs from 'fs/promises';
import path from 'path';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { AuthUser, LoginRequest, RegisterRequest, AuthResponse } from '../models/Auth';

const DATA_FILE = path.join(__dirname, '../../../../data/auth.json');
const JWT_SECRET = process.env.JWT_SECRET || 'tu-secreto-super-seguro';
const JWT_EXPIRES_IN = '24h';

export class AuthController {
  // Login
  static async login(req: Request, res: Response): Promise<void> {
    try {
      const { email, password }: LoginRequest = req.body;

      if (!email || !password) {
        res.status(400).json({
          error: 'Datos incompletos',
          message: 'Email y contraseña son requeridos'
        });
        return;
      }

      const data = await fs.readFile(DATA_FILE, 'utf-8');
      const authUsers: AuthUser[] = JSON.parse(data);

      const authUser = authUsers.find(u => u.email === email);
      if (!authUser) {
        res.status(401).json({
          error: 'Credenciales inválidas',
          message: 'Email o contraseña incorrectos'
        });
        return;
      }

      const isValidPassword = await bcrypt.compare(password, authUser.password);
      if (!isValidPassword) {
        res.status(401).json({
          error: 'Credenciales inválidas',
          message: 'Email o contraseña incorrectos'
        });
        return;
      }

      const token = jwt.sign(
        {
          userId: authUser.userId,
          email: authUser.email,
          role: authUser.role
        },
        JWT_SECRET,
        { expiresIn: JWT_EXPIRES_IN }
      );

      const response: AuthResponse = {
        token,
        user: {
          id: authUser.userId,
          email: authUser.email,
          role: authUser.role
        }
      };

      res.json(response);
    } catch (error) {
      console.error('Error en login:', error);
      res.status(500).json({
        error: 'Error interno del servidor',
        message: 'No se pudo procesar el login'
      });
    }
  }

  // Register
  static async register(req: Request, res: Response): Promise<void> {
    try {
      const { email, password, userId }: RegisterRequest = req.body;

      if (!email || !password || !userId) {
        res.status(400).json({
          error: 'Datos incompletos',
          message: 'Email, contraseña y userId son requeridos'
        });
        return;
      }

      const data = await fs.readFile(DATA_FILE, 'utf-8');
      const authUsers: AuthUser[] = JSON.parse(data);

      // Verificar si el email ya existe
      const existingUser = authUsers.find(u => u.email === email);
      if (existingUser) {
        res.status(409).json({
          error: 'Email duplicado',
          message: 'Ya existe una cuenta con ese email'
        });
        return;
      }

      // Verificar si el userId ya tiene credenciales
      const existingUserId = authUsers.find(u => u.userId === userId);
      if (existingUserId) {
        res.status(409).json({
          error: 'Usuario duplicado',
          message: 'Este usuario ya tiene credenciales de acceso'
        });
        return;
      }

      // Encriptar contraseña
      const hashedPassword = await bcrypt.hash(password, 10);

      const newAuthUser: AuthUser = {
        id: (authUsers.length + 1).toString(),
        userId,
        email,
        password: hashedPassword,
        role: 'user', // Por defecto es usuario
        createdAt: new Date().toISOString()
      };

      authUsers.push(newAuthUser);
      await fs.writeFile(DATA_FILE, JSON.stringify(authUsers, null, 2));

      res.status(201).json({
        message: 'Usuario registrado exitosamente',
        user: {
          id: newAuthUser.userId,
          email: newAuthUser.email,
          role: newAuthUser.role
        }
      });
    } catch (error) {
      console.error('Error en registro:', error);
      res.status(500).json({
        error: 'Error interno del servidor',
        message: 'No se pudo procesar el registro'
      });
    }
  }

  // Verify token
  static async verifyToken(req: Request, res: Response): Promise<void> {
    try {
      const authHeader = req.headers['authorization'];
      const token = authHeader && authHeader.split(' ')[1];

      if (!token) {
        res.status(401).json({
          error: 'Token requerido',
          message: 'Debe proporcionar un token'
        });
        return;
      }

      const decoded = jwt.verify(token, JWT_SECRET) as any;
      
      res.json({
        valid: true,
        user: {
          userId: decoded.userId,
          email: decoded.email,
          role: decoded.role
        }
      });
    } catch (error) {
      res.status(401).json({
        valid: false,
        error: 'Token inválido',
        message: 'El token proporcionado no es válido'
      });
    }
  }

  // Get current user
  static async getCurrentUser(req: Request, res: Response): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({
          error: 'No autenticado',
          message: 'Debe estar autenticado'
        });
        return;
      }

      res.json({
        user: {
          userId: req.user.userId,
          email: req.user.email,
          role: req.user.role
        }
      });
    } catch (error) {
      console.error('Error al obtener usuario actual:', error);
      res.status(500).json({
        error: 'Error interno del servidor',
        message: 'No se pudo obtener la información del usuario'
      });
    }
  }
} 