# eaytrans — Exportation Plateforme

Plateforme web professionnelle de gestion d'exportation maritime, de groupage en conteneurs (m³ & kg) et de suivi de colis depuis la **France vers Madagascar**.

## Stack technique

- **Framework** : Next.js 16 (App Router, Turbopack), React 19, TypeScript
- **UI & Design** : Tailwind CSS v4, shadcn/ui, Lucide React, Motion
- **Visualisation 3D & Graphiques** : Three.js (`@react-three/fiber`, `@react-three/drei`), Recharts
- **Base de données & ORM** : PostgreSQL + Prisma 7 (`@prisma/adapter-pg`)
- **Authentification & Validation** : NextAuth.js, `bcryptjs`, React Hook Form, Zod
- **Génération PDF** : `pdf-lib`, `qrcode`

## Installation et lancement

1. **Installer les dépendances** :
   ```bash
   npm install
   ```

2. **Configurer les variables d'environnement** :
   ```bash
   cp .env.example .env
   ```
   Renseigner notamment `DATABASE_URL` et `NEXTAUTH_SECRET` dans `.env`.

3. **Initialiser la base de données PostgreSQL et les données de démonstration** :
   ```bash
   npm run db:generate
   npx prisma db push
   npm run db:seed
   ```

4. **Lancer le serveur de développement** :
   ```bash
   npm run dev
   ```
   L'application est accessible sur `http://localhost:3000`.

## Comptes de démonstration (`prisma/seed.ts`)

| Rôle | Email | Mot de passe |
| :--- | :--- | :--- |
| Super Administrateur | `admin@exportation-plateforme.fr` | `Admin123!` |
| Agent de réception | `reception@exportation-plateforme.fr` | `Agent123!` |
| Agent de collecte | `collecte@exportation-plateforme.fr` | `Agent123!` |
| Client entreprise | `client@exportation-plateforme.fr` | `Client123!` |
| Client particulier | `jean.martin@exemple.fr` | `Client123!` |

## Documentation fonctionnelle

La documentation fonctionnelle détaillée est disponible dans [`docs/Documentation-Fonctionnelle-Exportation-Plateforme.pdf`](./docs/Documentation-Fonctionnelle-Exportation-Plateforme.pdf).
