# syntax=docker/dockerfile:1
FROM node:24-alpine AS base
RUN corepack enable
WORKDIR /app

FROM base AS build
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN --mount=type=cache,id=pnpm,target=/root/.local/share/pnpm/store pnpm install --frozen-lockfile
COPY . .
# Placeholders only satisfy build-time validation; real values are read at runtime.
RUN DATABASE_URL=postgres://build ORIGIN=http://build BETTER_AUTH_SECRET=build-only-placeholder-secret-00000000 pnpm build \
	&& pnpm prune --prod --ignore-scripts

FROM node:24-alpine AS runtime
WORKDIR /app
# Runtime deps: adapter-node bundles everything except `dependencies` in package.json.
# Only sharp (native binary) is loaded from node_modules at runtime; keep JS libs in devDependencies.
# BODY_SIZE_LIMIT: photo uploads up to 15 MB (adapter-node default is 512 kB).
# hooks.server.ts answers 413 above 1 MB on every route except /studio/upload.
ENV NODE_ENV=production PORT=3000 TZ=Europe/Berlin UPLOAD_DIR=/data/uploads BODY_SIZE_LIMIT=16M
COPY --from=build --chown=node:node /app/build ./build
COPY --from=build --chown=node:node /app/node_modules ./node_modules
COPY --from=build --chown=node:node /app/package.json ./
COPY --chown=node:node drizzle ./drizzle
RUN mkdir -p /data/uploads && chown node:node /data/uploads
USER node
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=5s CMD wget -qO- http://127.0.0.1:3000/healthz || exit 1
CMD ["node", "build"]
