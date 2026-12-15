# Oper web (Next.js) untuk Cloud Run. Dibangun dari akar monorepo.
FROM node:22-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json ./
COPY oper-fe/package.json oper-fe/
COPY oper-be/package.json oper-be/
COPY oper-agent/package.json oper-agent/
RUN npm ci --no-audit --no-fund

FROM node:22-alpine AS build
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npm run build -w oper-fe

FROM node:22-alpine AS run
WORKDIR /app
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1 PORT=8080 HOSTNAME=0.0.0.0
RUN addgroup -S oper && adduser -S oper -G oper
COPY --from=build --chown=oper:oper /app/oper-fe/.next/standalone ./
COPY --from=build --chown=oper:oper /app/oper-fe/.next/static ./oper-fe/.next/static
COPY --from=build --chown=oper:oper /app/oper-fe/public ./oper-fe/public
USER oper
EXPOSE 8080
CMD ["node", "oper-fe/server.js"]
