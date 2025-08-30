# database/Dockerfile
FROM node:18-alpine

# Set working directory
WORKDIR /app

# Copy package files if you have them in database folder
# COPY package*.json ./
# RUN npm ci

# Copy database files
COPY . ./

# Install required Node.js packages globally for seeding
RUN npm install -g mongoose bcryptjs dotenv

# Make sure the seed script is executable
RUN chmod +x seed-simple.js

# Run seed script as default command
CMD ["node", "seed-simple.js"]
