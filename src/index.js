// Ana uygulama dosyası
const app = require('./app');
const config = require('./config');

// Sunucuyu başlat
const PORT = config.port;
const ENV = config.environment;

console.log(`🚀 Uygulama başlatılıyor...`);
console.log(`📍 Ortam: ${ENV}`);
console.log(`🔌 Port: ${PORT}`);
console.log(`⏰ Zaman: ${new Date().toISOString()}`);

// Simüle edilmiş sunucu
const server = {
  listen: (port) => {
    console.log(`✅ Sunucu ${port} portunda dinleniyor`);
  },
  close: () => {
    console.log(`🛑 Sunucu kapatılıyor`);
  }
};

server.listen(PORT);

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM sinyali alındı, sunucu kapatılıyor...');
  server.close();
  process.exit(0);
});

module.exports = server;
