#!/bin/bash
# HMS Quick Start Script
set -e
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

echo -e "${GREEN}🏥 City Care HMS - Setup${NC}\n"

# Backend
echo -e "${YELLOW}Setting up backend...${NC}"
cd backend
if [ ! -f .env ]; then
  cp .env.example .env
  echo "⚠️  Created backend/.env - please set DATABASE_URL, JWT_SECRET, JWT_REFRESH_SECRET"
  echo "   Then re-run this script."
  exit 1
fi
npm install --silent
npx prisma generate --silent
npx prisma migrate dev --name init 2>/dev/null || npx prisma migrate deploy
node scripts/seed.js

# Frontend
echo -e "\n${YELLOW}Setting up frontend...${NC}"
cd ../frontend
if [ ! -f .env.local ]; then
  cp .env.local.example .env.local
fi
npm install --silent

echo -e "\n${GREEN}✅ Setup complete!${NC}"
echo ""
echo "Start backend:  cd backend && npm run dev"
echo "Start frontend: cd frontend && npm run dev"
echo ""
echo "Login: admin@hms.com / Admin@123"
echo "       dr.sharma@hms.com / Doctor@123"
echo "       patient1@hms.com / Patient@123"
