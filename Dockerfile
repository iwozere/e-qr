FROM node:26-alpine AS builder
WORKDIR /app

# Install dependencies (separate layer for caching)
COPY package*.json ./
COPY packages/core/package.json ./packages/core/
COPY packages/web/package.json ./packages/web/
RUN npm ci

# Build core first (web workspace depends on it via symlink)
COPY packages/core ./packages/core
RUN npm run build -w packages/core

# Build web
COPY packages/web ./packages/web
RUN npm run build -w packages/web

FROM nginx:alpine
COPY infra/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=builder /app/packages/web/dist /usr/share/nginx/html
EXPOSE 80
HEALTHCHECK --interval=30s --timeout=5s --retries=3 \
  CMD wget -qO- http://localhost/ || exit 1
