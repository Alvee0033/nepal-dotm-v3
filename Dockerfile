FROM node:20-alpine AS base

RUN apk add --no-cache python3 make g++

WORKDIR /app

COPY package.json package-lock.json* ./
RUN npm ci

COPY . .

RUN mkdir -p /app/data

ENV NEXT_TELEMETRY_DISABLED=1
ENV NODE_ENV=production
ENV PORT=3000
ENV DATABASE_PATH=/app/data/nepal3.sqlite
ENV PUBLIC_BASE_URL=https://dotm.dlimsvr.com

RUN npm run build

EXPOSE 3000

CMD ["npm", "start", "--", "-p", "3000"]
