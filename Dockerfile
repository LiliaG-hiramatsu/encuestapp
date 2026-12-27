# Etapa 1: compila el frontend
FROM node:24-alpine AS build-frontend
WORKDIR /app/frontend
COPY frontend/package*.json ./
RUN npm ci
COPY frontend/ ./
RUN npm run build

# Etapa 2: backend, que también sirve el frontend compilado
FROM node:24-alpine
ENV NODE_ENV=production
WORKDIR /app/backend
COPY backend/package*.json ./
RUN npm ci --omit=dev
COPY backend/ ./
COPY --from=build-frontend /app/frontend/dist ./public
USER node
EXPOSE 8080
CMD ["node", "bin/www.js"]
