# API Backend — Gestion École & Formations

API REST en Node.js, Express, TypeScript et SQLite (`better-sqlite3`) avec authentification JWT, validation Zod, pagination, résumé IA et webhook de paiement signé HMAC-SHA256.

## Installation & démarrage

```bash
cd backend
npm install
cp .env.example .env
npm run typecheck
npm run seed
npm run dev