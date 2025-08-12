const axios = require('axios');

const API_BASE_URL = 'http://localhost:3000/api';

// Colores para la consola
const colors = {
  green: '\x1b[32m',
  blue: '\x1b[34m',
  yellow: '\x1b[33m',
  red: '\x1b[31m',
  reset: '\x1b[0m'
};

function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

async function testAPI() {
  log('\n🚀 Iniciando pruebas de la API de Microservicios...', 'blue');
  
  try {
    // Test 1: Obtener todos los usuarios
    log('\n📋 Test 1: Obtener todos los usuarios', 'yellow');
    const usersResponse = await axios.get(`${API_BASE_URL}/users`);
    log(`✅ Usuarios obtenidos: ${usersResponse.data.length}`, 'green');
    console.log(usersResponse.data);

    // Test 2: Obtener todos los productos
    log('\n📋 Test 2: Obtener todos los productos', 'yellow');
    const productsResponse = await axios.get(`${API_BASE_URL}/products`);
    log(`✅ Productos obtenidos: ${productsResponse.data.length}`, 'green');
    console.log(productsResponse.data);

    // Test 3: Crear un nuevo usuario
    log('\n📋 Test 3: Crear un nuevo usuario', 'yellow');
    const newUser = {
      name: 'Juan Pérez',
      email: 'juan.perez@ejemplo.com',
      age: 30
    };
    const createUserResponse = await axios.post(`${API_BASE_URL}/users`, newUser);
    log('✅ Usuario creado exitosamente', 'green');
    console.log(createUserResponse.data);

    // Test 4: Crear un nuevo producto
    log('\n📋 Test 4: Crear un nuevo producto', 'yellow');
    const newProduct = {
      name: 'Monitor 4K',
      price: 299.99,
      description: 'Monitor de alta resolución para gaming',
      category: 'Electrónicos',
      stock: 10
    };
    const createProductResponse = await axios.post(`${API_BASE_URL}/products`, newProduct);
    log('✅ Producto creado exitosamente', 'green');
    console.log(createProductResponse.data);

    // Test 5: Obtener usuario por ID
    log('\n📋 Test 5: Obtener usuario por ID', 'yellow');
    const userId = createUserResponse.data.id;
    const getUserResponse = await axios.get(`${API_BASE_URL}/users/${userId}`);
    log('✅ Usuario obtenido por ID', 'green');
    console.log(getUserResponse.data);

    // Test 6: Obtener producto por ID
    log('\n📋 Test 6: Obtener producto por ID', 'yellow');
    const productId = createProductResponse.data.id;
    const getProductResponse = await axios.get(`${API_BASE_URL}/products/${productId}`);
    log('✅ Producto obtenido por ID', 'green');
    console.log(getProductResponse.data);

    // Test 7: Actualizar usuario
    log('\n📋 Test 7: Actualizar usuario', 'yellow');
    const updateUserData = {
      name: 'Juan Carlos Pérez',
      age: 31
    };
    const updateUserResponse = await axios.put(`${API_BASE_URL}/users/${userId}`, updateUserData);
    log('✅ Usuario actualizado exitosamente', 'green');
    console.log(updateUserResponse.data);

    // Test 8: Actualizar producto
    log('\n📋 Test 8: Actualizar producto', 'yellow');
    const updateProductData = {
      price: 279.99,
      stock: 8
    };
    const updateProductResponse = await axios.put(`${API_BASE_URL}/products/${productId}`, updateProductData);
    log('✅ Producto actualizado exitosamente', 'green');
    console.log(updateProductResponse.data);

    // Test 9: Eliminar usuario
    log('\n📋 Test 9: Eliminar usuario', 'yellow');
    await axios.delete(`${API_BASE_URL}/users/${userId}`);
    log('✅ Usuario eliminado exitosamente', 'green');

    // Test 10: Eliminar producto
    log('\n📋 Test 10: Eliminar producto', 'yellow');
    await axios.delete(`${API_BASE_URL}/products/${productId}`);
    log('✅ Producto eliminado exitosamente', 'green');

    // Test 11: Verificar eliminación
    log('\n📋 Test 11: Verificar eliminación', 'yellow');
    try {
      await axios.get(`${API_BASE_URL}/users/${userId}`);
    } catch (error) {
      if (error.response && error.response.status === 404) {
        log('✅ Usuario eliminado correctamente (404)', 'green');
      }
    }

    try {
      await axios.get(`${API_BASE_URL}/products/${productId}`);
    } catch (error) {
      if (error.response && error.response.status === 404) {
        log('✅ Producto eliminado correctamente (404)', 'green');
      }
    }

    log('\n🎉 ¡Todas las pruebas completadas exitosamente!', 'green');
    log('✅ API Gateway funcionando correctamente', 'green');
    log('✅ Servicio de Usuarios funcionando correctamente', 'green');
    log('✅ Servicio de Productos funcionando correctamente', 'green');

  } catch (error) {
    log('\n❌ Error durante las pruebas:', 'red');
    if (error.response) {
      log(`Status: ${error.response.status}`, 'red');
      log(`Data: ${JSON.stringify(error.response.data, null, 2)}`, 'red');
    } else {
      log(`Error: ${error.message}`, 'red');
    }
    
    log('\n💡 Asegúrate de que todos los servicios estén ejecutándose:', 'yellow');
    log('   npm run dev', 'blue');
  }
}

// Ejecutar las pruebas
testAPI(); 