# Build stage
FROM node:20 AS build
WORKDIR /app
COPY package.json tsconfig.json vitest.config.ts .sequelizerc ./
RUN npm install
COPY src ./src
COPY tests ./tests
RUN npm run build

# Production stage
FROM node:20-alpine AS runtime
WORKDIR /app
COPY --from=build /app/package.json ./
COPY --from=build /app/package-lock.json ./
RUN npm install --omit=dev
COPY --from=build /app/dist ./dist
EXPOSE 3000
USER node
CMD ["node", "dist/core/http/server.js"]
