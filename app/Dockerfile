# RI-06: imagen sin hardening — corre como root, filesystem escribible
FROM node:20-slim

# No se usa USER distinto a root (RI-06)
WORKDIR /app

COPY package*.json ./
RUN npm ci --only=production 2>&1 | tail -5

COPY . .
RUN npm run build

ENV NODE_ENV=production
ENV PORT=3000

EXPOSE 3000

# RI-06: sin --read-only, sin capabilities drop, como root
CMD ["node_modules/.bin/next", "start"]
