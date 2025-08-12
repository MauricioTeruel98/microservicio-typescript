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

async function testAuth() {
  log('\n🔐 Probando Servicio de Autenticación...', 'blue');
  
  try {
    // Test 1: Verificar que el servicio esté ejecutándose
    log('\n📋 Test 1: Verificar health check del API Gateway', 'yellow');
    try {
      const healthResponse = await axios.get('http://localhost:3000/health');
      log('✅ API Gateway funcionando', 'green');
      console.log(healthResponse.data);
    } catch (error) {
      log('❌ API Gateway no está ejecutándose', 'red');
      return;
    }

    // Test 2: Verificar health check del servicio de auth
    log('\n📋 Test 2: Verificar health check del servicio de autenticación', 'yellow');
    try {
      const authHealthResponse = await axios.get('http://localhost:3003/health');
      log('✅ Servicio de autenticación funcionando', 'green');
      console.log(authHealthResponse.data);
    } catch (error) {
      log('❌ Servicio de autenticación no está ejecutándose', 'red');
      log('💡 Ejecuta: npm run dev', 'yellow');
      return;
    }

    // Test 3: Probar login
    log('\n📋 Test 3: Probar login', 'yellow');
    try {
      const loginResponse = await axios.post(`${API_BASE_URL}/auth/login`, {
        email: 'ana@ejemplo.com',
        password: 'password'
      });
      log('✅ Login exitoso', 'green');
      console.log(loginResponse.data);
    } catch (error) {
      log('❌ Error en login:', 'red');
      if (error.response) {
        log(`Status: ${error.response.status}`, 'red');
        log(`Data: ${JSON.stringify(error.response.data, null, 2)}`, 'red');
      } else {
        log(`Error: ${error.message}`, 'red');
      }
    }

    // Test 4: Probar registro
    log('\n📋 Test 4: Probar registro', 'yellow');
    try {
      const registerResponse = await axios.post(`${API_BASE_URL}/auth/register`, {
        email: 'test@ejemplo.com',
        password: 'test123',
        userId: '999'
      });
      log('✅ Registro exitoso', 'green');
      console.log(registerResponse.data);
    } catch (error) {
      log('❌ Error en registro:', 'red');
      if (error.response) {
        log(`Status: ${error.response.status}`, 'red');
        log(`Data: ${JSON.stringify(error.response.data, null, 2)}`, 'red');
      } else {
        log(`Error: ${error.message}`, 'red');
      }
    }

    // Test 5: Probar registro con email duplicado
    log('\n📋 Test 5: Probar registro con email duplicado', 'yellow');
    try {
      await axios.post(`${API_BASE_URL}/auth/register`, {
        email: 'ana@ejemplo.com',
        password: 'test123',
        userId: '999'
      });
      log('❌ Debería haber fallado por email duplicado', 'red');
    } catch (error) {
      if (error.response && error.response.status === 409) {
        log('✅ Correctamente rechazó email duplicado', 'green');
      } else {
        log('❌ Error inesperado:', 'red');
        log(`Status: ${error.response?.status}`, 'red');
        log(`Data: ${JSON.stringify(error.response?.data, null, 2)}`, 'red');
      }
    }

  } catch (error) {
    log('\n❌ Error general:', 'red');
    log(`Error: ${error.message}`, 'red');
  }
}

// Ejecutar las pruebas
testAuth(); 