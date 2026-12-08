# Builds the image for the backend API.

# Base image: Node.js 22 on Alpine Linux (a small Linux distribution).
FROM node:22-alpine

# All following commands run in /app inside the image.
WORKDIR /app

# Copy only the package files first, so Docker can reuse the cached dependency layer
# when just the source code has changed.
COPY package*.json ./

# Install the exact dependency versions listed in package-lock.json.
RUN npm ci

# Copy the rest of the project (files listed in .dockerignore are left out).
COPY . .

# Compile the TypeScript sources to JavaScript (output in dist/).
RUN npm run build

# Documents that the app listens on port 3000. The port is actually published in docker-compose.
EXPOSE 3000

# npm start runs "prestart" (npm run migrate) first: if a migration fails the container exits
# instead of running on the wrong schema. Any platform that starts the app with npm start migrates too.
CMD ["npm", "start"]
