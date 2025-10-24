### Builder stage: install server and frontend deps and build both
FROM node:18-alpine AS builder
WORKDIR /usr/src/app

# install server deps
COPY package*.json ./
RUN npm install

# prepare frontend and build
COPY frontend/package*.json ./frontend/
COPY frontend/ ./frontend/
RUN cd frontend && npm install && npm run build

# copy server tsconfig and src and build server
COPY tsconfig.server.json ./
COPY tsconfig.json ./
COPY src ./src
RUN npm run build:ts

### Runtime stage
FROM node:18-alpine AS runtime
WORKDIR /usr/src/app
COPY package*.json ./
RUN npm install --omit=dev --no-audit --no-fund

# copy server dist and frontend build
COPY --from=builder /usr/src/app/dist ./dist
COPY --from=builder /usr/src/app/frontend/dist ./frontend/dist

EXPOSE 3000
CMD ["node", "dist/server.js"]
