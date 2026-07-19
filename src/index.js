const http = require('http');
const Application = require('./app');
const config = require('./config');

const app = new Application();
app.start();

// Azure App Service PORT verir; yoksa config.port
const PORT = process.env.PORT || config.port;

const server = http.createServer((req, res) => {
  if (req.url === '/health' || req.url === '/') {
    const body = JSON.stringify(app.healthCheck(), null, 2);
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(body);
    return;
  }

  if (req.url === '/info') {
    const body = JSON.stringify(app.getInfo(), null, 2);
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(body);
    return;
  }

  res.writeHead(404, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({ error: 'Not found' }));
});

server.listen(PORT, () => {
  console.log(`Sunucu ${PORT} portunda dinleniyor`);
  console.log(`Ortam: ${config.environment}`);
});

process.on('SIGTERM', () => {
  console.log('SIGTERM alindi, kapatiliyor...');
  server.close(() => process.exit(0));
});
