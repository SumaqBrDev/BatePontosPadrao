// Render API create service
// Run: node create_render_service.cjs

const https = require('https');

// You need a Render API key with write access
// Get it from: https://dashboard.render.com/account/api-keys
const RENDER_API_KEY = process.env.RENDER_API_KEY || 'YOUR_RENDER_API_KEY_HERE';

const data = JSON.stringify({
  type: 'web_service',
  name: 'bate-pontos-padrao-backend',
  repo: 'https://github.com/SumaqBrDev/BatePontosPadrao',
  branch: 'main',
  rootDir: 'backend',
  buildCommand: 'npm install && npm run build',
  startCommand: 'npm start',
  envVars: [
    {key: 'DATABASE_URL', value: 'postgresql://neondb_owner:***@ep-summer-mouse-acykjeoc-pooler.sa-east-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require'},
    {key: 'JWT_ACCESS_SECRET', value: '7374e933c7f5eaa5a8c9735bdb81d081b12ddd0661ec5c878878d85117960603'},
    {key: 'JWT_REFRESH_SECRET', value: 'd7d80ff1fa1e3b599e7e762b19fcb88ff165d697152cabf312127563b3829e57'},
    {key: 'CORS_ORIGINS', value: 'https://bate-pontos-padrao.netlify.app'},
    {key: 'NODE_ENV', value: 'production'},
    {key: 'PORT', value: '3001'}
  ]
});

const options = {
  hostname: 'api.render.com',
  path: '/v1/services',
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${RENDER_API_KEY}`,
    'Content-Type': 'application/json',
    'Content-Length': Buffer.byteLength(data)
  }
};

if (RENDER_API_KEY === 'YOUR_RENDER_API_KEY_HERE') {
  console.log('❌ Debes configurar RENDER_API_KEY en variables de entorno');
  console.log('   Obtén uno en: https://dashboard.render.com/account/api-keys');
  process.exit(1);
}

const req = https.request(options, (res) => {
  let body = '';
  res.on('data', (chunk) => body += chunk);
  res.on('end', () => {
    console.log('Status:', res.statusCode);
    const parsed = JSON.parse(body);
    if (res.statusCode === 201 || res.statusCode === 200) {
      console.log('✅ Servicio creado:', parsed.serviceDetails.url);
    } else {
      console.log('❌ Error:', JSON.stringify(parsed, null, 2));
    }
  });
});

req.on('error', (e) => console.error('Error:', e.message));
req.write(data);
req.end();