# Exemples d'appels API

## Endpoints publics

### Lister tous les événements
```bash
curl -X GET http://localhost:3000/api/events
```

**Réponse :**
```json
[
  {
    "id": "clp123...",
    "title": "Élection du Meilleur Employé 2024",
    "description": "Votez pour le meilleur employé...",
    "status": "ONGOING",
    "banner": "/uploads/banner.jpg",
    "startDate": "2024-01-01T00:00:00.000Z",
    "endDate": "2024-12-31T23:59:59.000Z",
    "_count": {
      "votes": 15
    }
  }
]
```

### Détails d'un événement
```bash
curl -X GET http://localhost:3000/api/events/clp123...
```

**Réponse :**
```json
{
  "id": "clp123...",
  "title": "Élection du Meilleur Employé 2024",
  "description": "Votez pour le meilleur employé...",
  "status": "ONGOING",
  "totalVotes": 15,
  "candidates": [
    {
      "id": "clp456...",
      "name": "Marie Dupont",
      "bio": "Marie est une développeuse senior...",
      "imageUrl": "/uploads/marie.jpg",
      "_count": {
        "votes": 8
      }
    }
  ]
}
```

### Vérifier si un utilisateur a voté
```bash
curl -X GET "http://localhost:3000/api/events/clp123.../check-vote?deviceId=uuid-device-123"
```

**Réponse (pas encore voté) :**
```json
{
  "hasVoted": false
}
```

**Réponse (déjà voté) :**
```json
{
  "hasVoted": true,
  "candidateId": "clp456...",
  "votedAt": "2024-01-15T10:30:00.000Z"
}
```

### Créer un vote
```bash
curl -X POST http://localhost:3000/api/vote \
  -H "Content-Type: application/json" \
  -d '{
    "eventId": "clp123...",
    "candidateId": "clp456...",
    "deviceId": "uuid-device-123"
  }'
```

**Réponse (succès) :**
```json
{
  "success": true,
  "voteId": "clp789...",
  "totals": {
    "totalVotes": 16,
    "candidateVotes": 9
  }
}
```

**Réponse (déjà voté) :**
```json
{
  "alreadyVoted": true,
  "candidateId": "clp456..."
}
```

## Endpoints Admin

### Authentification
Tous les endpoints admin nécessitent une authentification basique :
```bash
# Username: admin
# Password: [ADMIN_PASSWORD from .env]
curl -u admin:your_password ...
```

### Lister les événements (admin)
```bash
curl -u admin:password -X GET http://localhost:3000/api/admin/events
```

### Créer un événement
```bash
curl -u admin:password -X POST http://localhost:3000/api/admin/events \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Nouvel Événement",
    "description": "Description de l'\''événement",
    "status": "UPCOMING",
    "startDate": "2024-06-01T00:00:00.000Z",
    "endDate": "2024-06-30T23:59:59.000Z"
  }'
```

### Créer un candidat
```bash
curl -u admin:password -X POST http://localhost:3000/api/admin/candidates \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Nouveau Candidat",
    "bio": "Biographie du candidat",
    "eventId": "clp123...",
    "imageUrl": "/uploads/candidate.jpg",
    "order": 1
  }'
```

### Upload d'image
```bash
curl -u admin:password -X POST http://localhost:3000/api/admin/upload \
  -F "file=@/path/to/image.jpg"
```

**Réponse :**
```json
{
  "success": true,
  "url": "/uploads/uuid-filename.jpg",
  "filename": "uuid-filename.jpg"
}
```

## Codes d'erreur

| Code | Description |
|------|-------------|
| 400 | Paramètres manquants ou invalides |
| 401 | Authentification requise (admin) |
| 404 | Ressource non trouvée |
| 409 | Conflit (vote déjà existant) |
| 429 | Trop de requêtes (rate limiting) |
| 500 | Erreur interne du serveur |

## Rate Limiting

- **POST /api/vote** : 30 requêtes par minute par IP
- Autres endpoints : pas de limite actuellement

## Headers utiles

```bash
# Pour les requêtes JSON
-H "Content-Type: application/json"

# Pour l'authentification admin
-u admin:password

# User-Agent personnalisé
-H "User-Agent: MyApp/1.0"
```