# Basit tek-stage Dockerfile
FROM node:18-alpine

WORKDIR /app

# Bağımlılıkları kopyala ve yükle
COPY package*.json ./
RUN npm install --omit=dev

# Kaynak kodları kopyala
COPY src/ ./src/

# Healthcheck
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
    CMD node -e "require('http').get('http://localhost:3000', (r) => {if (r.statusCode !== 200) throw new Error(r.statusCode)})"

# Port expose et
EXPOSE 3000

# Uygulamayı başlat
CMD ["node", "src/index.js"]
