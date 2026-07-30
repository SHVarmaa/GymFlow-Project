#!/bin/bash
set -e

echo "GymFlow — Catalyst Deploy Script"
echo "================================="

# 1. Install dependencies
echo "Installing dependencies..."
npm install

# 2. Build web app
echo "Building web app..."
npm run build --workspace=apps/web

# 3. Copy web build to Catalyst web-client directory
echo "Copying web build..."
mkdir -p web-client/gymflow-web
cp -r apps/web/dist/* web-client/gymflow-web/

# 4. Build API
echo "Building API..."
npm run build --workspace=apps/api

# 5. Copy API build to Catalyst functions directory
echo "Copying API build..."
mkdir -p functions/gymflow-api/dist
cp -r apps/api/dist/* functions/gymflow-api/dist/

# 6. Deploy to Catalyst
echo "Deploying to Catalyst..."
catalyst deploy

echo ""
echo "Deploy complete!"
echo "Your app is live on Zoho Catalyst."
