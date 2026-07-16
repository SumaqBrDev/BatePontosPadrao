const https = require('https');
https.get('https://bate-pontos-padrao.netlify.app/assets/index-CjvKuMbJ.js', (res) => {
  let body = '';
  res.on('data', c => body += c);
  res.on('end', () => {
    if (body.includes('render.com')) {
      console.log('API URL: render.com (production)');
    } else if (body.includes('localhost:3001')) {
      console.log('API URL: localhost:3001 (FALLBACK - env var not injected!)');
    } else if (body.includes('/api')) {
      console.log('API has /api prefix but URL source unclear');
    } else {
      console.log('Cannot determine API URL');
    }
  });
});
