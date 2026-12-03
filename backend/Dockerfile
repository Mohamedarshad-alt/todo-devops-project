FROM node:22-trixie-slim

WORKDIR /app/backend

RUN apt-get update && \
    apt-get upgrade -y && \
    apt-get install -y \
    python3 \
    make \
    g++ \
    && rm -rf /var/lib/apt/lists/*

# Copy dependency files
COPY backend/package*.json ./

# Install application dependencies
RUN npm ci

# Copy application source
COPY backend/ ./
COPY frontend/ /app/frontend/

# Create database directory
RUN mkdir -p /app/backend/data

# Remove npm tooling from the runtime image
RUN rm -rf /usr/local/lib/node_modules/npm \
    /usr/local/bin/npm \
    /usr/local/bin/npx

EXPOSE 3000

CMD ["node", "server.js"]
