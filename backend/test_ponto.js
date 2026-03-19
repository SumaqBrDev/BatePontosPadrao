const http = require('http');

async function testFlow() {
  try {
    const loginRes = await fetch('http://localhost:3001/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'admin@escola.com.br', senha: 'admin123' })
    });
    const loginData = await loginRes.json();
    const token = loginData.dados.accessToken;
    console.log('Login OK, Token acquired');

    const marcarRes = await fetch('http://localhost:3001/api/ponto/marcar', {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${token}` }
    });
    const marcarData = await marcarRes.json();
    console.log('Marcar Ponto Result:', marcarData);
  } catch (err) {
    console.error('Test Error:', err);
  }
}
testFlow();
