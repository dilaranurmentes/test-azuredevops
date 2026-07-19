# Multi-stage Dockerfile
# Stage 1: Build
FROM node:18-alpine AS builder

WORKDIR /app

# Bağımlılıkları kopyala
COPY package*.json ./

# Dependencies yükle
RUN npm ci --only=production

# Kaynak kodları kopyala
COPY src/ ./src/

# Stage 2: Runtime
FROM node:18-alpine

WORKDIR /app

# Node modules'ü builder'dan kopyala
COPY --from=builder /app/node_modules ./node_modules

# Kaynak kodları kopyala
COPY --from=builder /app/src ./src

# Package.json kopyala
COPY package*.json ./

# Healthcheck
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
    CMD node -e "require('http').get('http://localhost:3000', (r) => {if (r.statusCode !== 200) throw new Error(r.statusCode)})"

# Port expose et
EXPOSE 3000

# Uygulamayı başlat
CMD ["node", "src/index.js"]
