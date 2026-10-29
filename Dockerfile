# syntax=docker/dockerfile:1
# Production image for the VPS deploy (docs/deploy-vps.md).
# Packages a Next.js standalone build made beforehand with `npm run build`
# (CI does this on the runner, with its build cache). NEXT_PUBLIC_* are inlined
# at that build step; server secrets (AI key, Firebase Admin) are runtime env.
#
# Layers go from least to most often changed. CI builds with
# SOURCE_DATE_EPOCH=0 and rewrite-timestamp, so a layer whose files did not
# change keeps its digest and the VPS skips pulling it: node_modules only
# changes with the lockfile and public only with new assets.

FROM node:22-bookworm-slim
WORKDIR /app
ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    PORT=3000 \
    HOSTNAME=0.0.0.0
COPY --chown=node:node .next/standalone/node_modules ./node_modules
COPY --chown=node:node public ./public
COPY --chown=node:node --exclude=node_modules .next/standalone ./
COPY --chown=node:node .next/static ./.next/static
USER node
EXPOSE 3000
CMD ["node", "server.js"]
