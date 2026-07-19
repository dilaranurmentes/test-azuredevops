// Konfigürasyon dosyası
// Ortama göre farklı ayarlar

const env = process.env.NODE_ENV || 'development';

const defaults = {
  development: {
    environment: 'Development',
    port: 3000,
    database: 'localhost:5432/app_dev',
    logLevel: 'debug',
    apiUrl: 'http://localhost:3000'
  },
  staging: {
    environment: 'Staging',
    port: 3000,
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

const selected = defaults[env] || defaults.development;

// Azure App Service PORT'u process.env.PORT ile verir
module.exports = {
  ...selected,
  port: Number(process.env.PORT) || selected.port
};
