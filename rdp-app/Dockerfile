# syntax=docker/dockerfile:1
# RDPFlex image: one image, two processes (docs/RDPFLEX_SPEC.md §11).
#   web     npm start          (site, API, webhooks)
#   worker  npm run worker     (delivery, lifecycle, provider checks)
#   migrate npx prisma migrate deploy (one shot, before web and worker)

FROM node:24-bookworm-slim AS deps
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1
COPY package.json package-lock.json ./
# No install scripts (embedded-postgres, sharp… are not needed to run).
RUN npm ci --ignore-scripts

FROM deps AS build
# Public URL is inlined in the client bundle at build time.
ARG NEXT_PUBLIC_APP_URL=https://rdpflex.com
ENV NEXT_PUBLIC_APP_URL=$NEXT_PUBLIC_APP_URL
COPY . .
# Placeholder values: only needed to load the configuration during the build.
RUN DATABASE_URL=postgresql://build:build@localhost:5432/build npx prisma generate \
 && DATABASE_URL=postgresql://build:build@localhost:5432/build \
    AUTH_SECRET=build-only-secret-build-only-secret-0000 \
    DATA_ENCRYPTION_KEY=0000000000000000000000000000000000000000000000000000000000000000 \
    npm run build \
 && npm prune --omit=dev --ignore-scripts \
 && npm install --no-save --omit=dev --ignore-scripts tsx

FROM node:24-bookworm-slim AS runner
WORKDIR /app
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1 PORT=3000
RUN useradd --system --uid 1001 --home /app rdpflex
COPY --from=build --chown=rdpflex:rdpflex /app/node_modules ./node_modules
COPY --from=build --chown=rdpflex:rdpflex /app/.next ./.next
COPY --from=build --chown=rdpflex:rdpflex /app/public ./public
COPY --from=build --chown=rdpflex:rdpflex /app/src ./src
COPY --from=build --chown=rdpflex:rdpflex /app/messages ./messages
COPY --from=build --chown=rdpflex:rdpflex /app/prisma ./prisma
COPY --from=build --chown=rdpflex:rdpflex /app/scripts ./scripts
COPY --from=build --chown=rdpflex:rdpflex /app/package.json /app/prisma.config.ts /app/next.config.ts /app/tsconfig.json ./
USER rdpflex
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=5s --start-period=40s CMD node -e "fetch('http://localhost:3000/api/health').then(r=>process.exit(r.status<500?0:1)).catch(()=>process.exit(1))"
CMD ["npm", "start"]
