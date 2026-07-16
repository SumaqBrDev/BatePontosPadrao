const https = require('https');
https.get('https://bate-pontos-padrao.netlify.app', (res) => {
  let body = '';
  res.on('data', c => body += c);
  res.on('end', () => {
    const jsMatch = body.match(/src="\/assets\/([^"]+\.js)"/);
    console.log('HTML:', body.slice(0, 300));
    console.log('JS bundle:', jsMatch ? jsMatch[1] : 'not found');
    if (body.includes('/api/')) {
      console.log('HTML contains /api/ - YES');
    } else {
      console.log('HTML contains /api/ - NO');
    }
  });
});
