// Uygulama mantığı
const config = require('./config');

class Application {
  constructor() {
    this.name = 'Release Artifact Demo';
    this.version = '1.0.0';
    this.config = config;
  }

  /**
   * Uygulamayı başlat
   */
  start() {
    console.log(`${this.name} v${this.version} başlatıldı`);
    this.logEnvironmentInfo();
  }

  /**
   * Ortam bilgilerini logla
   */
  logEnvironmentInfo() {
    console.log('=== Ortam Bilgileri ===');
    console.log(`Ortam: ${this.config.environment}`);
    console.log(`Veritabanı: ${this.config.database}`);
    console.log(`API URL: ${this.config.apiUrl}`);
    console.log(`Log Seviyesi: ${this.config.logLevel}`);
    console.log('=======================');
  }

  /**
   * Sağlık kontrolü
   */
  healthCheck() {
    return {
      status: 'healthy',
      timestamp: new Date().toISOString(),
      version: this.version,
      environment: this.config.environment
    };
  }

  /**
   * Bilgi al
   */
  getInfo() {
    return {
      name: this.name,
      version: this.version,
      environment: this.config.environment,
      uptime: process.uptime()
    };
  }
}

module.exports = Application;
