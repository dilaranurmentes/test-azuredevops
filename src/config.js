// Konfigürasyon dosyası
// Ortama göre farklı ayarlar

const env = process.env.NODE_ENV || 'development';

const config = {
  development: {
    environment: 'Development',
    port: 3000,
    database: 'localhost:5432/app_dev',
    logLevel: 'debug',
    apiUrl: 'http://localhost:3000'
  },
  staging: {
    environment: 'Staging',
    port: 3001,
    database: 'staging-db:5432/app_staging',
    logLevel: 'info',
    apiUrl: 'https://staging-api.example.com'
  },
  production: {
    environment: 'Production',
    port: 3000,
    database: 'prod-db:5432/app_prod',
    logLevel: 'warn',
    apiUrl: 'https://api.example.com'
  }
};

module.exports = config[env] || config.development;
