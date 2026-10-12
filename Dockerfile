# Production image for the VPS deploy (docs/deploy-vps.md).
# Packages a Next.js standalone build made beforehand with `npm run build`
# (CI does this on the runner, with its build cache). NEXT_PUBLIC_* are inlined
# at that build step; server secrets (AI key, Firebase Admin) are runtime env.

FROM node:22-bookworm-slim
WORKDIR /app
ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    PORT=3000 \
    HOSTNAME=0.0.0.0
COPY --chown=node:node public ./public
COPY --chown=node:node .next/standalone ./
COPY --chown=node:node .next/static ./.next/static
USER node
EXPOSE 3000
CMD ["node", "server.js"]
