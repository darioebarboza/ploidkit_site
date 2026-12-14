# syntax=docker/dockerfile:1
# The site, in three targets:
#   dev  Astro's dev server, reloading on every change (compose service "dev")
#   web  the built site served by nginx, as the host will serve it (compose service "web")
#   build  the static build alone, in /site/dist

FROM node:24-slim AS deps
ENV ASTRO_TELEMETRY_DISABLED=1
RUN mkdir /site && chown node:node /site
USER node
WORKDIR /site
COPY --chown=node:node package.json package-lock.json ./
RUN npm ci --no-audit --no-fund

FROM deps AS dev
COPY --chown=node:node . .
EXPOSE 4321
# Compose keeps node_modules in a volume, which outlives the image: after a
# pull that adds a dependency, npm ci brings the volume up to the lock (it
# empties node_modules, not the volume itself). --ignore-lock: Astro's lock
# (.astro/dev.json) lives in the mounted folder and outlives the container, so
# a new one would take it for a running server.
CMD ["sh", "-c", "npm ls --depth=0 >/dev/null 2>&1 || npm ci --no-audit --no-fund; exec npm run dev -- --host 0.0.0.0 --port 4321 --ignore-lock"]

FROM deps AS build
COPY --chown=node:node . .
RUN npm run build

FROM nginx:1.29-alpine AS web
COPY docker/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /site/dist /usr/share/nginx/html
EXPOSE 80
HEALTHCHECK --interval=30s --timeout=3s CMD wget -qO /dev/null http://127.0.0.1/ || exit 1
