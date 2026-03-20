FROM node:20-slim

RUN apt-get update && apt-get install -y openssl libssl-dev

WORKDIR /app

# Copy all configs
COPY package*.json ./
COPY tsconfig.json ./
COPY prisma ./prisma/

# Install ALL dependencies (including dev for tsc)
RUN npm install

# Copy source code
COPY . .

# Generate Prisma Client
RUN npx prisma generate

# Build TypeScript
RUN npm run build

# Final environment settings
ENV PORT=3001
ENV NODE_ENV=production
EXPOSE 3001

# Start with node directly
CMD ["node", "dist/server.js"]