
# Stage 1: Build the React application
FROM node:22-alpine AS build

WORKDIR /app

# Copy dependency manifests
COPY package*.json ./

# Install dependencies
RUN npm ci

# Copy application source code
COPY . .

# Build production files (empty API base URL uses same origin via Caddy /api/*)
ENV VITE_API_BASE_URL=""
RUN npm run build


# Stage 2: Serve the production build
FROM nginx:alpine

# Copy SPA nginx configuration
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Copy build output from the previous stage
COPY --from=build /app/dist /usr/share/nginx/html

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
