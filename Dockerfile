FROM node:22-alpine

RUN apk add --no-cache ca-certificates curl tar openssl

WORKDIR /app

COPY package*.json ./
RUN npm ci --omit=dev && npm cache clean --force

COPY index.js ./
COPY assets ./assets

ENV NODE_ENV=production \
    PORT=8080 \
    BK_DATA_DIR=/data

VOLUME ["/data"]
EXPOSE 8080

HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 \
  CMD curl -fsS http://127.0.0.1:${PORT:-8080}/az/login > /dev/null || exit 1

CMD ["node", "index.js"]
