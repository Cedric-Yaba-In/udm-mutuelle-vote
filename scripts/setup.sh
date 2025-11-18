#!/bin/bash

echo "🚀 Configuration de l'application UDM Mutuelle Vote"
echo "=================================================="

# Vérifier si Node.js est installé
if ! command -v node &> /dev/null; then
    echo "❌ Node.js n'est pas installé. Veuillez l'installer d'abord."
    exit 1
fi

# Vérifier si npm est installé
if ! command -v npm &> /dev/null; then
    echo "❌ npm n'est pas installé. Veuillez l'installer d'abord."
    exit 1
fi

echo "✅ Node.js $(node --version) détecté"
echo "✅ npm $(npm --version) détecté"

# Installer les dépendances
echo ""
echo "📦 Installation des dépendances..."
npm install

if [ $? -ne 0 ]; then
    echo "❌ Erreur lors de l'installation des dépendances"
    exit 1
fi

# Vérifier si le fichier .env existe
if [ ! -f .env ]; then
    echo ""
    echo "⚙️  Création du fichier .env..."
    cp .env.example .env
    echo "✅ Fichier .env créé à partir de .env.example"
    echo "⚠️  IMPORTANT: Modifiez le fichier .env avec vos paramètres"
else
    echo "✅ Fichier .env existant"
fi

# Vérifier si PostgreSQL est accessible
echo ""
echo "🗄️  Vérification de la base de données..."

# Lire DATABASE_URL depuis .env
if [ -f .env ]; then
    export $(grep -v '^#' .env | xargs)
fi

if [ -z "$DATABASE_URL" ]; then
    echo "⚠️  DATABASE_URL non définie dans .env"
    echo "   Exemple: DATABASE_URL=\"postgresql://username:password@localhost:5432/udm_vote_db\""
else
    echo "✅ DATABASE_URL configurée"
fi

# Générer le client Prisma
echo ""
echo "🔧 Génération du client Prisma..."
npx prisma generate

if [ $? -ne 0 ]; then
    echo "❌ Erreur lors de la génération du client Prisma"
    exit 1
fi

# Proposer de créer la base de données
echo ""
read -p "🗄️  Voulez-vous créer/migrer la base de données maintenant? (y/N): " -n 1 -r
echo
if [[ $REPLY =~ ^[Yy]$ ]]; then
    echo "📊 Création des migrations..."
    npx prisma migrate dev --name init
    
    if [ $? -eq 0 ]; then
        echo "✅ Base de données migrée avec succès"
        
        # Proposer le seeding
        echo ""
        read -p "🌱 Voulez-vous ajouter des données d'exemple? (y/N): " -n 1 -r
        echo
        if [[ $REPLY =~ ^[Yy]$ ]]; then
            npm run db:seed
            if [ $? -eq 0 ]; then
                echo "✅ Données d'exemple ajoutées"
            else
                echo "⚠️  Erreur lors du seeding (non critique)"
            fi
        fi
    else
        echo "❌ Erreur lors de la migration"
        echo "   Vérifiez votre DATABASE_URL et que PostgreSQL est accessible"
    fi
fi

echo ""
echo "🎉 Configuration terminée!"
echo ""
echo "📋 Prochaines étapes:"
echo "   1. Modifiez le fichier .env avec vos paramètres"
echo "   2. Lancez l'application: npm run dev"
echo "   3. Ouvrez http://localhost:3000"
echo "   4. Admin: http://localhost:3000/admin (admin / [ADMIN_PASSWORD])"
echo ""
echo "📚 Documentation:"
echo "   - README.md : Guide complet"
echo "   - docs/api-examples.md : Exemples d'API"
echo "   - docs/security-monitoring.md : Sécurité"
echo ""
echo "🐳 Alternative Docker:"
echo "   docker-compose up -d"
echo ""