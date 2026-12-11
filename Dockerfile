ARG PORT

# Development Stage
FROM node:24-alpine AS development
WORKDIR /app

# Install OpenSSL for Prisma
RUN apk add --no-cache openssl

COPY package*.json ./
COPY prisma ./prisma
RUN npm ci

EXPOSE 3001

# Build Stage
FROM node:24-alpine AS build
WORKDIR /app

RUN apk add --no-cache openssl

COPY package*.json ./
COPY . .

RUN npm ci
RUN npm run build
ENV NODE_ENV production

RUN npm prune --omit=dev && npm cache clean --force

# Production Stage
FROM node:24-alpine AS production
WORKDIR /app

RUN apk add --no-cache openssl tini

COPY package*.json ./
COPY prisma ./prisma
COPY --from=build /app/dist ./dist
COPY --from=build /app/node_modules ./node_modules

EXPOSE $PORT

CMD [ "/sbin/tini", "--", "node", "/app/dist/src/main" ]
