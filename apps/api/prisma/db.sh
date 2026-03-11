#!/bin/bash
# Database utility scripts

# Colors
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo -e "${YELLOW}E-learning Platform - Database Utils${NC}\n"

case "$1" in
  "migrate")
    echo -e "${GREEN}Running migrations...${NC}"
    npx prisma migrate dev --name "$2"
    ;;
  "seed")
    echo -e "${GREEN}Seeding database...${NC}"
    npx ts-node prisma/seed.ts
    ;;
  "sync")
    echo -e "${GREEN}Syncing Prisma schema with database...${NC}"
    npx prisma db push
    ;;
  "reset")
    echo -e "${YELLOW}Resetting database...${NC}"
    npx prisma migrate reset --force
    ;;
  "studio")
    echo -e "${GREEN}Opening Prisma Studio...${NC}"
    npx prisma studio
    ;;
  "generate")
    echo -e "${GREEN}Generating Prisma client...${NC}"
    npx prisma generate
    ;;
  *)
    echo "Usage: $0 {migrate|seed|sync|reset|studio|generate} [args]"
    echo ""
    echo "Examples:"
    echo "  $0 migrate   initial-schema"
    echo "  $0 seed"
    echo "  $0 reset"
    echo "  $0 studio"
    ;;
esac
