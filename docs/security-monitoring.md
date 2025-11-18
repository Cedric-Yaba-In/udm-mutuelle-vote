# Plan de Sécurité et Monitoring

## Mesures de Sécurité Implémentées

### 1. Protection Anti-Vote Multiple
- **Contrainte unique** : `eventId + deviceId` en base de données
- **Stockage des métadonnées** : IP, deviceId, userAgent pour audit
- **Vérification côté serveur** : Validation avant insertion

### 2. Rate Limiting
- **Limite** : 30 requêtes/minute par IP sur `/api/vote`
- **Implémentation** : Map en mémoire avec fenêtre glissante
- **Réponse** : HTTP 429 avec message explicite

### 3. Authentification Admin
- **Méthode** : HTTP Basic Auth
- **Middleware** : Protection automatique des routes `/admin/*`
- **Variables** : Mot de passe via `ADMIN_PASSWORD`

### 4. Validation des Données
- **Paramètres requis** : Vérification côté serveur
- **Types de fichiers** : Restriction aux images (JPEG, PNG, WebP, GIF)
- **Taille des fichiers** : Limite 5MB pour les uploads

## Détection d'Anomalies

### 1. Votes Suspects
```sql
-- IPs avec plus de 10 votes en 1 heure
SELECT voterIp, COUNT(*) as vote_count
FROM Vote 
WHERE createdAt > NOW() - INTERVAL '1 hour'
GROUP BY voterIp 
HAVING COUNT(*) > 10;
```

### 2. Patterns Anormaux
```sql
-- Même userAgent avec différents deviceId
SELECT userAgent, COUNT(DISTINCT deviceId) as unique_devices
FROM Vote 
GROUP BY userAgent 
HAVING COUNT(DISTINCT deviceId) > 5;
```

### 3. Votes Groupés
```sql
-- Votes créés dans la même minute
SELECT DATE_TRUNC('minute', createdAt) as minute_slot, COUNT(*) as votes
FROM Vote 
GROUP BY DATE_TRUNC('minute', createdAt)
HAVING COUNT(*) > 20;
```

## Monitoring et Alertes

### 1. Métriques Clés
- **Votes par minute** : Détecter les pics anormaux
- **Taux d'erreur 429** : Surveillance du rate limiting
- **Votes par IP unique** : Identifier les comportements suspects
- **Temps de réponse API** : Performance des endpoints

### 2. Alertes Recommandées

#### Alerte Haute Priorité
- Plus de 100 votes en 5 minutes
- Plus de 50 erreurs 429 en 10 minutes
- Même IP avec plus de 20 votes/heure

#### Alerte Moyenne Priorité
- Plus de 10 votes du même userAgent en 1 heure
- Temps de réponse > 2 secondes sur `/api/vote`
- Erreurs 500 répétées

### 3. Logs d'Audit
```javascript
// Exemple de log structuré
{
  "timestamp": "2024-01-15T10:30:00Z",
  "event": "vote_attempt",
  "eventId": "clp123...",
  "candidateId": "clp456...",
  "voterIp": "192.168.1.100",
  "deviceId": "uuid-device-123",
  "userAgent": "Mozilla/5.0...",
  "success": true,
  "reason": null
}
```

## Scripts de Monitoring

### 1. Détection d'Anomalies (à exécuter toutes les 5 minutes)
```bash
#!/bin/bash
# check-voting-anomalies.sh

# Vérifier les votes suspects
SUSPICIOUS_IPS=$(psql $DATABASE_URL -t -c "
  SELECT voterIp FROM Vote 
  WHERE createdAt > NOW() - INTERVAL '1 hour'
  GROUP BY voterIp 
  HAVING COUNT(*) > 10;
")

if [ ! -z "$SUSPICIOUS_IPS" ]; then
  echo "ALERT: IPs suspectes détectées: $SUSPICIOUS_IPS"
  # Envoyer notification (email, Slack, etc.)
fi
```

### 2. Rapport Quotidien
```bash
#!/bin/bash
# daily-report.sh

echo "=== Rapport Quotidien de Vote ==="
echo "Date: $(date)"
echo ""

# Statistiques générales
psql $DATABASE_URL -c "
  SELECT 
    COUNT(*) as total_votes,
    COUNT(DISTINCT voterIp) as unique_ips,
    COUNT(DISTINCT deviceId) as unique_devices
  FROM Vote 
  WHERE DATE(createdAt) = CURRENT_DATE;
"

# Top 10 des IPs
echo "Top 10 IPs par nombre de votes:"
psql $DATABASE_URL -c "
  SELECT voterIp, COUNT(*) as votes
  FROM Vote 
  WHERE DATE(createdAt) = CURRENT_DATE
  GROUP BY voterIp 
  ORDER BY votes DESC 
  LIMIT 10;
"
```

## Recommandations de Déploiement

### 1. Variables d'Environnement Sécurisées
```bash
# Production
ADMIN_PASSWORD="complex_random_password_123!"
DATABASE_URL="postgresql://user:pass@secure-host:5432/db"
NEXTAUTH_SECRET="random_32_char_secret_key_here"
```

### 2. Reverse Proxy (Nginx)
```nginx
# Rate limiting additionnel
limit_req_zone $binary_remote_addr zone=vote:10m rate=30r/m;

location /api/vote {
    limit_req zone=vote burst=5 nodelay;
    proxy_pass http://localhost:3000;
    
    # Headers de sécurité
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
}
```

### 3. Base de Données
- **Connexions SSL** : Obligatoires en production
- **Backups automatiques** : Quotidiens avec rétention 30 jours
- **Monitoring** : CPU, mémoire, connexions actives

### 4. Monitoring Externe
- **Uptime monitoring** : Vérification toutes les minutes
- **Performance monitoring** : APM (Application Performance Monitoring)
- **Log aggregation** : Centralisation des logs (ELK, Datadog, etc.)

## Plan d'Incident

### 1. Détection de Fraude Massive
1. **Immédiat** : Activer le mode maintenance
2. **Analyse** : Identifier les patterns suspects
3. **Nettoyage** : Supprimer les votes frauduleux
4. **Renforcement** : Ajuster les limites de sécurité

### 2. Surcharge Serveur
1. **Scaling** : Augmenter les ressources
2. **Rate limiting** : Réduire les limites temporairement
3. **Cache** : Activer la mise en cache agressive
4. **Communication** : Informer les utilisateurs

### 3. Compromission Admin
1. **Changement** : Mot de passe admin immédiat
2. **Audit** : Vérifier les modifications récentes
3. **Rollback** : Restaurer si nécessaire
4. **Investigation** : Analyser les logs d'accès

## Outils Recommandés

### 1. Monitoring
- **Grafana + Prometheus** : Métriques et dashboards
- **Sentry** : Monitoring d'erreurs
- **DataDog** : APM complet

### 2. Sécurité
- **Fail2ban** : Protection contre les attaques par force brute
- **ModSecurity** : WAF (Web Application Firewall)
- **Let's Encrypt** : Certificats SSL automatiques

### 3. Logs
- **Winston** : Logging structuré en Node.js
- **ELK Stack** : Elasticsearch, Logstash, Kibana
- **Fluentd** : Collecteur de logs