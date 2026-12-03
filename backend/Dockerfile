FROM node:22-bookworm-slim

WORKDIR /app/backend

# Install native build dependencies
RUN apt-get update && apt-get install -y \
    python3 \
    make \
    g++ \
    && rm -rf /var/lib/apt/lists/*

# Copy dependency files
COPY backend/package*.json ./

# Compile SQLite for this Linux environment
RUN npm_config_build_from_source=true npm ci

# Copy backend source code
COPY backend/ ./

# Copy frontend source code
COPY frontend/ /app/frontend/

# Create database directory
RUN mkdir -p /app/backend/data

EXPOSE 3000

CMD ["npm", "start"]