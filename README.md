// README.md
# Travel Agency Platform

Plateforme complète d'agence de voyage B2C/B2B2C avec gestion des réservations hôtels, voitures et vols.

## Quick Start

### Prérequis
- Node.js LTS (≥18)
- MongoDB Community Server (port 27017)

### Installation
```bash
npm install
cp apps/api/.env.example apps/api/.env.api.local
cp apps/web/.env.example apps/web/.env.web.local
npm run seed
npm run dev
```

### Accès
- API: http://localhost:3000
- Web: http://localhost:5173

### Comptes de test
- Admin: admin@travelagency.local / AdminTest123!
- Agent: agent@travelagency.local / AgentTest123!
- Supplier: hotel@grandhotel.local / HotelTest123!

## Architecture

### Stack
- **Frontend**: React + Vite, Tailwind + shadcn/ui, React Query
- **Backend**: Express + Mongoose, JWT auth
- **Database**: MongoDB local
- **Monorepo**: npm workspaces

### Structure
```
apps/
├── api/     # Express API
└── web/     # React SPA
packages/
├── config/  # Shared schemas & constants  
└── ui/      # Shared components
```

## Scripts disponibles

```bash
npm run dev          # Développement complet
npm run dev:api      # API seule
npm run dev:web      # Web seule
npm run build        # Build production
npm run test         # Tests unitaires
npm run lint         # Vérification code
npm run seed:reset   # Reset + reseed DB
```

## Contribution

1. `npm run lint` avant commit
2. Tests requis pour nouvelles fonctionnalités
3. Format: `npm run format`

// .husky/pre-commit
#!/usr/bin/env sh
. "$(dirname -- "$0")/_/husky.sh"

npm run lint
npm run test