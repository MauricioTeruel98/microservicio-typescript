# Microservicios con TypeScript

Este proyecto demuestra una arquitectura de microservicios básica usando TypeScript, Node.js y Express.

## 🏗️ Arquitectura

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   API Gateway   │    │  Servicio       │    │  Servicio       │
│   (Puerto 3000) │    │  Autenticación  │    │  Usuarios       │
│                 │    │  (Puerto 3003)  │    │  (Puerto 3001)  │
└─────────────────┘    └─────────────────┘    └─────────────────┘
         │                       │                       │
         └───────────────────────┼───────────────────────┘
                                 │
                    ┌─────────────────┐
                    │  Servicio       │
                    │  Productos      │
                    │  (Puerto 3002)  │
                    └─────────────────┘
                                 │
                    ┌─────────────────┐
                    │   Base de       │
                    │   Datos         │
                    │   (JSON files)  │
                    └─────────────────┘
```

## 📁 Estructura del Proyecto

```
microservicios-typescript/
├── gateway/                 # API Gateway
│   ├── src/
│   │   ├── routes/
│   │   ├── middleware/
│   │   └── server.ts
│   └── package.json
├── services/
│   ├── auth/               # Servicio de Autenticación
│   │   ├── src/
│   │   │   ├── controllers/
│   │   │   ├── models/
│   │   │   ├── routes/
│   │   │   ├── middleware/
│   │   │   └── server.ts
│   │   └── package.json
│   ├── users/              # Servicio de Usuarios
│   │   ├── src/
│   │   │   ├── controllers/
│   │   │   ├── models/
│   │   │   ├── routes/
│   │   │   └── server.ts
│   │   └── package.json
│   └── products/           # Servicio de Productos
│       ├── src/
│       │   ├── controllers/
│       │   ├── models/
│       │   ├── routes/
│       │   └── server.ts
│       └── package.json
├── frontend/               # Interfaz Web
│   ├── index.html
│   ├── styles.css
│   ├── script.js
│   ├── server.js
│   └── package.json
├── data/                   # Datos compartidos
│   ├── users.json
│   ├── products.json
│   └── auth.json
├── package.json
└── README.md
```

## 🚀 Instalación y Ejecución

### 1. Instalar dependencias
```bash
npm run install:all
```

### 2. Ejecutar en modo desarrollo
```bash
npm run dev
```

### 3. Ejecutar en modo producción
```bash
npm run build
npm start
```

### 4. Acceder al frontend
Una vez que todos los servicios estén ejecutándose, abre tu navegador y ve a:
```
http://localhost:8080
```

## 🌐 Endpoints

### API Gateway (http://localhost:3000)

#### Autenticación
- `POST /api/auth/login` - Iniciar sesión
- `POST /api/auth/register` - Registrar nuevo usuario
- `POST /api/auth/verify` - Verificar token
- `GET /api/auth/me` - Obtener usuario actual

#### Usuarios
- `GET /api/users` - Obtener todos los usuarios
- `GET /api/users/:id` - Obtener usuario por ID
- `POST /api/users` - Crear nuevo usuario
- `PUT /api/users/:id` - Actualizar usuario
- `DELETE /api/users/:id` - Eliminar usuario

#### Productos
- `GET /api/products` - Obtener todos los productos
- `GET /api/products/:id` - Obtener producto por ID
- `POST /api/products` - Crear nuevo producto
- `PUT /api/products/:id` - Actualizar producto
- `DELETE /api/products/:id` - Eliminar producto

### Frontend (http://localhost:8080)
- **Sistema de Roles**: Diferentes vistas según el rol del usuario
  - **Administradores**: Panel completo con gestión de usuarios y productos
  - **Usuarios Normales**: Vista de catálogo de productos en formato de cards
- Formularios modales para crear y editar
- Tablas responsivas con acciones (solo admin)
- Cards de productos con filtros por categoría y búsqueda
- Notificaciones en tiempo real
- Diseño moderno y responsivo
- Autenticación con JWT y manejo de sesiones

### Servicios Directos

#### Servicio de Autenticación (http://localhost:3003)
- `POST /auth/login` - Iniciar sesión
- `POST /auth/register` - Registrar nuevo usuario
- `POST /auth/verify` - Verificar token
- `GET /auth/me` - Obtener usuario actual

#### Servicio de Usuarios (http://localhost:3001)
- `GET /users` - Obtener todos los usuarios
- `GET /users/:id` - Obtener usuario por ID
- `POST /users` - Crear nuevo usuario
- `PUT /users/:id` - Actualizar usuario
- `DELETE /users/:id` - Eliminar usuario

#### Servicio de Productos (http://localhost:3002)
- `GET /products` - Obtener todos los productos
- `GET /products/:id` - Obtener producto por ID
- `POST /products` - Crear nuevo producto
- `PUT /products/:id` - Actualizar producto
- `DELETE /products/:id` - Eliminar producto

## 📝 Ejemplos de Uso

### Autenticación

#### Registrar un usuario
```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "nuevo@ejemplo.com",
    "password": "miContraseña123",
    "userId": "4"
  }'
```

#### Iniciar sesión
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "ana@ejemplo.com",
    "password": "password"
  }'
```

#### Verificar token
```bash
curl -X POST http://localhost:3000/api/auth/verify \
  -H "Authorization: Bearer TU_TOKEN_AQUI"
```

#### Obtener usuario actual
```bash
curl -X GET http://localhost:3000/api/auth/me \
  -H "Authorization: Bearer TU_TOKEN_AQUI"
```

### Usuarios

#### Crear un usuario
```bash
curl -X POST http://localhost:3000/api/users \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer TU_TOKEN_AQUI" \
  -d '{
    "name": "Juan Pérez",
    "email": "juan@ejemplo.com",
    "age": 30
  }'
```

### Productos

#### Crear un producto
```bash
curl -X POST http://localhost:3000/api/products \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer TU_TOKEN_AQUI" \
  -d '{
    "name": "Laptop Gaming",
    "price": 1200.00,
    "description": "Laptop para gaming de alto rendimiento",
    "category": "Electrónicos",
    "stock": 10
  }'
```

## 🎯 Conceptos Aprendidos

1. **Separación de Responsabilidades**: Cada servicio maneja su propio dominio
2. **API Gateway**: Punto de entrada único que enruta las peticiones
3. **Comunicación entre Servicios**: Los servicios se comunican via HTTP
4. **Independencia**: Cada servicio puede ser desarrollado y desplegado independientemente
5. **Escalabilidad**: Los servicios pueden escalar independientemente
6. **Autenticación Centralizada**: Servicio dedicado para manejar identidad y acceso
7. **JWT Tokens**: Autenticación stateless y escalable
8. **Middleware de Seguridad**: Protección de rutas y control de acceso

## 🔧 Tecnologías Utilizadas

- **TypeScript**: Tipado estático
- **Node.js**: Runtime de JavaScript
- **Express**: Framework web
- **Axios**: Cliente HTTP para comunicación entre servicios
- **Concurrently**: Ejecutar múltiples servicios simultáneamente
- **JWT**: Tokens de autenticación
- **bcryptjs**: Encriptación de contraseñas
- **Helmet**: Seguridad HTTP

## 🔐 Autenticación y Seguridad

### **Arquitectura de Autenticación**

El sistema utiliza un **servicio de autenticación separado** que maneja:

- **Login/Logout**: Autenticación de usuarios
- **Registro**: Creación de credenciales
- **JWT Tokens**: Autenticación stateless
- **Encriptación**: Contraseñas hasheadas con bcrypt
- **Roles**: Control de acceso basado en roles (user/admin)

### **Flujo de Autenticación**

1. **Registro**: Usuario crea perfil → Crea credenciales de acceso
2. **Login**: Usuario se autentica → Recibe JWT token
3. **Acceso**: Token se valida en cada petición
4. **Autorización**: Middleware verifica roles y permisos

### **Usuarios de Prueba**

```json
{
  "email": "ana@ejemplo.com",
  "password": "password",
  "role": "user"
},
{
  "email": "carlos@ejemplo.com", 
  "password": "password",
  "role": "admin"
},
{
  "email": "maria@ejemplo.com",
  "password": "password", 
  "role": "user"
}
```

### **Protección de Rutas**

```typescript
// Rutas públicas
app.use('/api/auth', authRoutes);

// Rutas protegidas
app.use('/api/users', authenticateToken, userRoutes);
app.use('/api/products', authenticateToken, productRoutes);

// Rutas con roles específicos
app.delete('/api/users/:id', authenticateToken, requireAdmin, deleteUser);
```

### **Variables de Entorno**

```bash
JWT_SECRET=tu-secreto-super-seguro
JWT_EXPIRES_IN=24h
```

## 👥 Sistema de Roles

### **Roles Disponibles**

- **admin**: Acceso completo al sistema
- **user**: Acceso limitado al catálogo

### **Funcionalidades por Rol**

#### **Administradores (admin)**
- ✅ **Gestión de Usuarios**: CRUD completo de usuarios
- ✅ **Gestión de Productos**: CRUD completo de productos  
- ✅ **Panel de Administración**: Tablas con todas las funcionalidades
- ✅ **Formularios**: Crear, editar y eliminar registros
- ✅ **Acceso Total**: Todas las funcionalidades disponibles

#### **Usuarios Normales (user)**
- ✅ **Catálogo de Productos**: Vista en formato cards
- ✅ **Filtros**: Por categoría y búsqueda de texto
- ✅ **Información Detallada**: Precios, stock, descripciones
- ❌ **Sin Gestión**: No pueden modificar datos
- ❌ **Sin Acceso Admin**: No ven paneles de administración

### **Interfaz Adaptativa**

El frontend se adapta automáticamente según el rol:

```javascript
// Ejemplo de lógica de roles
if (user.role === 'admin') {
    showAdminPanel(); // Tablas de gestión
} else {
    showUserCatalog(); // Cards de productos
}
```

### **Usuarios de Prueba con Roles**

```json
{
  "email": "mauricioteruel1998@gmail.com",
  "password": "password123",
  "role": "admin"
},
{
  "email": "ana@ejemplo.com",
  "password": "password123", 
  "role": "user"
},
{
  "email": "carlos@ejemplo.com",
  "password": "password123",
  "role": "user"
}
```

### **Protección de Rutas por Rol**

```typescript
// Rutas públicas
app.use('/api/auth', authRoutes);

// Rutas protegidas para admin
app.use('/api/users', authenticateToken, requireAdmin, userRoutes);
app.use('/api/products/admin', authenticateToken, requireAdmin, productAdminRoutes);

// Rutas públicas para productos (catálogo)
app.use('/api/products', productRoutes);
```

## 📚 Próximos Pasos

1. ✅ ~~Agregar autenticación y autorización~~ (Implementado)
2. Implementar base de datos real (PostgreSQL, MongoDB)
3. Agregar mensajería asíncrona (RabbitMQ, Redis)
4. Implementar circuit breakers para resiliencia
5. Agregar logging y monitoreo
6. Implementar Docker y Kubernetes
7. Agregar refresh tokens
8. Implementar OAuth2/OpenID Connect
9. Agregar rate limiting
10. Implementar auditoría de seguridad

## 🔧 Troubleshooting

### **Problemas Comunes**

#### Error de CORS
```bash
# Verificar que todos los servicios estén ejecutándose
npm run dev
```

#### Error de Autenticación
```bash
# Verificar que el token sea válido
curl -X POST http://localhost:3000/api/auth/verify \
  -H "Authorization: Bearer TU_TOKEN"
```

#### Error de Base de Datos
```bash
# Verificar que los archivos JSON existan
ls data/
# Debería mostrar: auth.json, users.json, products.json
```

#### Puerto en Uso
```bash
# Verificar puertos disponibles
netstat -ano | findstr :3000
netstat -ano | findstr :3001
netstat -ano | findstr :3002
netstat -ano | findstr :3003
netstat -ano | findstr :8080
```

### **Logs de Servicios**

- **API Gateway**: `http://localhost:3000/health`
- **Auth Service**: `http://localhost:3003/health`
- **Users Service**: `http://localhost:3001/health`
- **Products Service**: `http://localhost:3002/health`
- **Frontend**: `http://localhost:8080` 