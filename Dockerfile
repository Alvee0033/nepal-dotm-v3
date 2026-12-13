FROM node:22-slim AS base

RUN apt-get update && apt-get install -y --no-install-recommends python3 make g++ && rm -rf /var/lib/apt/lists/*

WORKDIR /app

COPY package.json package-lock.json* ./
RUN npm ci && npm rebuild better-sqlite3 --build-from-source

COPY . .

RUN mkdir -p /app/data

ENV NEXT_TELEMETRY_DISABLED=1
ENV NODE_ENV=production
ENV PORT=3000
ENV DATABASE_PATH=/app/data/nepal3.sqlite
ENV PUBLIC_BASE_URL=https://dotm.dlimsvr.com

RUN npm run build

EXPOSE 3000

CMD ["npx", "next", "start", "-p", "3000"]
