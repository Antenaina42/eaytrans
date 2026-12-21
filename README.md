# eaytrans — Exportation Plateforme

Plateforme web professionnelle de gestion d'exportation maritime, de groupage en conteneurs (m³ & kg) et de suivi de colis depuis la **France vers Madagascar**.

## Stack technique

- **Framework** : Next.js 16 (App Router, Turbopack), React 19, TypeScript
- **UI & Design** : Tailwind CSS v4, shadcn/ui, Lucide React, Motion
- **Visualisation 3D & Graphiques** : Three.js (`@react-three/fiber`, `@react-three/drei`), Recharts
- **Base de données & ORM** : MySQL / MariaDB + Prisma 7 (`@prisma/adapter-mariadb`) + `mysql2`
- **Authentification & Validation** : NextAuth.js, `bcryptjs`, React Hook Form, Zod
- **Génération PDF** : `pdf-lib`, `qrcode`

## Installation locale (WAMP MySQL)

1. **Installer les dépendances** :
   ```bash
   npm install
   ```

2. **Configurer `.env`** :
   ```bash
   cp .env.example .env
   ```

3. **Initialiser MySQL et les données de démonstration** :
   ```bash
   npm run db:generate
   npx prisma db push --config=prisma7.config.ts
   npm run db:seed
   ```
   *(Ou importer directement [`database/u697568943_eay.sql`](./database/u697568943_eay.sql) dans phpMyAdmin.)*

4. **Lancer le serveur de développement** :
   ```bash
   npm run dev
   ```

## Déploiement sur Hostinger (`https://visual-dimgray-yak-77.hostingersite.com/`)

1. **Importer la base de données dans phpMyAdmin** :
   - Ouvrir **hPanel → Bases de données → phpMyAdmin** sur la base `u697568943_eay`.
   - Importer le fichier [`database/u697568943_eay.sql`](./database/u697568943_eay.sql) (`35` tables + `229` enregistrements initiaux).

2. **Configurer les variables d'environnement dans hPanel Node.js** :
   - `DATABASE_URL="mysql://u697568943_eay:VOTRE_MOT_DE_PASSE@localhost:3306/u697568943_eay"` *(ou l'hôte MySQL indiqué par Hostinger)*
   - `NEXTAUTH_URL="https://visual-dimgray-yak-77.hostingersite.com"`
   - `NEXT_PUBLIC_APP_URL="https://visual-dimgray-yak-77.hostingersite.com"`
   - `NEXTAUTH_SECRET` *(clé secrète aléatoire 32+ caractères)*

3. **Tester la connexion MySQL directe** (optionnel) :
   ```bash
   node database/db.js
   ```

## Comptes de démonstration

| Rôle | Email | Mot de passe |
| :--- | :--- | :--- |
| Super Administrateur | `admin@exportation-plateforme.fr` | `Admin123!` |
| Agent de réception | `reception@exportation-plateforme.fr` | `Agent123!` |
| Agent de collecte | `collecte@exportation-plateforme.fr` | `Agent123!` |
| Client entreprise | `client@exportation-plateforme.fr` | `Client123!` |
| Client particulier | `jean.martin@exemple.fr` | `Client123!` |
