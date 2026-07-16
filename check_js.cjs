const https = require('https');
https.get('https://bate-pontos-padrao.netlify.app/assets/index-DOomZ6_m.js', (res) => {
  let body = '';
  res.on('data', c => body += c);
  res.on('end', () => {
    // Check for api prefix in axios config
    if (body.includes('VITE_API_URL') && body.includes('/api')) {
      console.log('✅ JS has VITE_API_URL + /api prefix');
    } else if (body.includes('VITE_API_URL')) {
      console.log('❓ JS has VITE_API_URL but missing /api');
    } else if (body.includes('localhost:3001') && body.includes('/api')) {
      console.log('✅ JS has localhost:3001 + /api prefix');
    } else if (body.includes('localhost:3001')) {
      console.log('❌ JS has localhost:3001 but MISSING /api prefix');
    } else {
      console.log('❓ Cannot determine API config');
    }
    if (body.includes('super-admin')) {
      console.log('❌ JS still contains super-admin route reference');
    } else if (body.includes('super_admin')) {
      console.log('❓ JS has super_admin reference');
    }
    console.log('Bundle size:', (body.length / 1024).toFixed(1), 'KB');
  });
});
