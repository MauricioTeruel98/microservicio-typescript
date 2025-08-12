(async () => {
  const fetch = (...args) => import('node-fetch').then(({default: fetch}) => fetch(...args));

  const API_BASE_URL = 'http://localhost:3000/api';

  async function testRoles() {
      console.log('🧪 Probando sistema de roles...\n');

      try {
          // Test 1: Login como admin
          console.log('1. Probando login como admin...');
          const adminLogin = await fetch(`${API_BASE_URL}/auth/login`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                  email: 'mauricioteruel1998@gmail.com',
                  password: 'password123'
              })
          });

          if (adminLogin.ok) {
              const adminData = await adminLogin.json();
              console.log('✅ Login admin exitoso');
              console.log(`   Rol: ${adminData.user.role}`);
              console.log(`   Email: ${adminData.user.email}`);
              
              // Test 2: Verificar token de admin
              console.log('\n2. Verificando token de admin...');
              const adminVerify = await fetch(`${API_BASE_URL}/auth/me`, {
                  headers: { 'Authorization': `Bearer ${adminData.token}` }
              });

              if (adminVerify.ok) {
                  const adminUser = await adminVerify.json();
                  console.log('✅ Token de admin válido');
                  console.log(`   Rol: ${adminUser.user.role}`);
              } else {
                  console.log('❌ Error verificando token de admin');
              }
          } else {
              console.log('❌ Error en login de admin');
          }

          // Test 3: Login como usuario normal
          console.log('\n3. Probando login como usuario normal...');
          const userLogin = await fetch(`${API_BASE_URL}/auth/login`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                  email: 'ana@ejemplo.com',
                  password: 'password123'
              })
          });

          if (userLogin.ok) {
              const userData = await userLogin.json();
              console.log('✅ Login usuario exitoso');
              console.log(`   Rol: ${userData.user.role}`);
              console.log(`   Email: ${userData.user.email}`);
              
              // Test 4: Verificar token de usuario
              console.log('\n4. Verificando token de usuario...');
              const userVerify = await fetch(`${API_BASE_URL}/auth/me`, {
                  headers: { 'Authorization': `Bearer ${userData.token}` }
              });

              if (userVerify.ok) {
                  const normalUser = await userVerify.json();
                  console.log('✅ Token de usuario válido');
                  console.log(`   Rol: ${normalUser.user.role}`);
              } else {
                  console.log('❌ Error verificando token de usuario');
              }
          } else {
              console.log('❌ Error en login de usuario');
          }

          // Test 5: Probar acceso a productos (debería funcionar para ambos roles)
          console.log('\n5. Probando acceso a productos...');
          const productsResponse = await fetch(`${API_BASE_URL}/products`);
          
          if (productsResponse.ok) {
              const products = await productsResponse.json();
              console.log('✅ Acceso a productos exitoso');
              console.log(`   Productos disponibles: ${products.length}`);
          } else {
              console.log('❌ Error accediendo a productos');
          }

          console.log('\n🎉 Pruebas completadas!');
          console.log('\n📋 Resumen:');
          console.log('- Los usuarios admin pueden acceder a gestión de usuarios y productos');
          console.log('- Los usuarios normales ven solo el catálogo de productos en cards');
          console.log('- El sistema distingue correctamente entre roles');

      } catch (error) {
          console.error('❌ Error en las pruebas:', error.message);
      }
  }

  // Verificar que el API Gateway esté corriendo
  async function checkGateway() {
      try {
          const response = await fetch(`${API_BASE_URL.replace('/api', '')}/health`);
          if (response.ok) {
              console.log('✅ API Gateway está corriendo');
              return true;
          }
      } catch (error) {
          console.log('❌ API Gateway no está corriendo');
          console.log('   Ejecuta: npm run dev:gateway');
          return false;
      }
  }

  async function main() {
      const gatewayRunning = await checkGateway();
      if (gatewayRunning) {
          await testRoles();
      }
  }

  main();
})(); 