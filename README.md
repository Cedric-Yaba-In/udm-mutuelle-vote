# UDM Mutuelle Vote

Application de vote en ligne pour événements, développée avec Next.js, TypeScript, TailwindCSS, PostgreSQL et Prisma.

## Fonctionnalités

### Front-office (Public)
- Liste des événements avec statuts (À venir, En cours, Terminé)
- Pages détaillées des événements avec candidats
- Système de vote sans inscription
- Protection anti-vote multiple (IP + deviceId + userAgent)
- Pages candidats avec galeries d'images et biographies

### Back-office (Admin)
- Interface d'administration protégée
- CRUD complet pour événements et candidats
- Upload d'images (S3 ou local)
- Statistiques et export des votes
- Gestion des statuts d'événements

## Installation

### Prérequis
- Node.js 18+
- PostgreSQL
- npm ou yarn

### Installation locale

1. **Cloner le projet**
```bash
git clone <repository-url>
cd udm-mutuelle-vote
```

2. **Installer les dépendances**
```bash
npm install
```

3. **Configuration de l'environnement**
```bash
cp .env.example .env
```

Modifier le fichier `.env` avec vos paramètres :
```env
DATABASE_URL="postgresql://username:password@localhost:5432/udm_vote_db"
ADMIN_PASSWORD="your_secure_password"
NEXT_PUBLIC_APP_NAME="UDM Mutuelle Vote"
```

4. **Base de données**
```bash
# Créer et appliquer les migrations
npx prisma migrate dev --name init

# Générer le client Prisma
npx prisma generate
```

5. **Lancer l'application**
```bash
npm run dev
```

L'application sera accessible sur http://localhost:3000

### Installation avec Docker

1. **Lancer avec Docker Compose**
```bash
docker-compose up -d
```

2. **Appliquer les migrations**
```bash
docker-compose exec app npx prisma migrate dev --name init
```

## Structure du projet

```
/app
  /admin              # Interface d'administration
  /events             # Pages publiques des événements
    /[eventId]        # Détail d'un événement
      /candidates     # Pages des candidats
  /api                # Routes API
    /vote             # Endpoint de vote
    /events           # API événements
    /admin            # API admin
/lib
  prisma.ts           # Client Prisma
  getClientIp.ts      # Utilitaire IP
  device.ts           # Gestion deviceId
  rateLimit.ts        # Rate limiting
/components
  EventCard.tsx       # Carte d'événement
  CandidateCard.tsx   # Carte de candidat
  VoteButton.tsx      # Bouton de vote
  ProgressBar.tsx     # Barre de progression
/prisma
  schema.prisma       # Schéma de base de données
```

## API Endpoints

### Public
- `GET /api/events` - Liste des événements
- `GET /api/events/[id]` - Détails d'un événement
- `GET /api/events/[id]/check-vote` - Vérifier si déjà voté
- `POST /api/vote` - Créer un vote

### Admin
- `GET/POST /api/admin/events` - CRUD événements
- `GET/POST /api/admin/candidates` - CRUD candidats
- `POST /api/admin/upload` - Upload d'images
- `GET /api/admin/events/[id]/export` - Export CSV

## Sécurité

### Anti-triche
- Contrainte unique par événement et deviceId
- Rate limiting par IP (30 req/min)
- Stockage IP, deviceId et userAgent
- Vérification statut événement

### Protection admin
- Authentification par mot de passe
- Routes protégées par middleware

## Tests

### Tests unitaires
```bash
npm test
```

### Tests E2E (à implémenter)
```bash
npm run test:e2e
```

## Déploiement

### Vercel + Base de données managée

1. **Préparer la base de données**
   - Créer une base PostgreSQL (Supabase, Neon, PlanetScale)
   - Configurer DATABASE_URL

2. **Déployer sur Vercel**
```bash
vercel --prod
```

3. **Variables d'environnement Vercel**
```
DATABASE_URL=postgresql://...
ADMIN_PASSWORD=...
NEXT_PUBLIC_APP_NAME=UDM Mutuelle Vote
```

4. **Migrations en production**
```bash
npx prisma migrate deploy
```

### Variables d'environnement requises

| Variable | Description | Exemple |
|----------|-------------|---------|
| `DATABASE_URL` | URL PostgreSQL | `postgresql://user:pass@host:5432/db` |
| `ADMIN_PASSWORD` | Mot de passe admin | `secure_password_123` |
| `NEXT_PUBLIC_APP_NAME` | Nom de l'application | `UDM Mutuelle Vote` |
| `AWS_ACCESS_KEY_ID` | Clé AWS (optionnel) | `AKIA...` |
| `AWS_SECRET_ACCESS_KEY` | Secret AWS (optionnel) | `...` |
| `AWS_S3_BUCKET` | Bucket S3 (optionnel) | `my-vote-images` |

## Commandes utiles

```bash
# Base de données
npm run db:push          # Pousser le schéma
npm run db:generate      # Générer le client
npm run db:studio        # Interface Prisma Studio

# Développement
npm run dev              # Serveur de développement
npm run build            # Build production
npm run start            # Serveur production
npm run lint             # Linter

# Docker
docker-compose up -d     # Lancer les services
docker-compose down      # Arrêter les services
docker-compose logs app  # Voir les logs
```

## Monitoring et alertes

### Détection d'anomalies
- Surveillance des votes multiples par IP
- Logs des tentatives de vote échouées
- Alertes sur rate limiting dépassé

### Métriques recommandées
- Nombre de votes par événement
- Taux de tentatives bloquées
- Performance des endpoints

## Support

Pour toute question ou problème :
1. Vérifier les logs : `docker-compose logs app`
2. Vérifier la base de données : `npm run db:studio`
3. Consulter la documentation Prisma et Next.js

## Licence

Propriétaire - UDM Mutuelle