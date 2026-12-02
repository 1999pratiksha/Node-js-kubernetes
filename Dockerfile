# Stage 1: Base image
FROM node:22-alpine

# Set working directory
WORKDIR /app

# Copy package files
COPY package*.json ./

# Install production dependencies
RUN npm ci --omit=dev

# Copy application files
COPY app.js .

# Run as non-root user
USER node

# Application port
EXPOSE 3000

# Start application
CMD ["node", "app.js"]
